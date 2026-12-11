// Compression des photos dans le navigateur, avant l'envoi au serveur.
// Une photo de téléphone (4000 px, 5 à 30 Mo) devient un fichier de 1920 px max, environ 300 à 800 Ko :
// l'envoi de l'annonce est beaucoup plus rapide, surtout en 4G.

const MAX_SIDE = 1920
const QUALITY = 0.82
// En dessous de ce poids, on garde la photo telle quelle (déjà légère).
const SKIP_UNDER_BYTES = 400 * 1024

let webpSupported: boolean | null = null
function canEncodeWebp(): boolean {
  if (webpSupported === null) {
    try {
      const c = document.createElement("canvas")
      c.width = c.height = 1
      webpSupported = c.toDataURL("image/webp").startsWith("data:image/webp")
    } catch {
      webpSupported = false
    }
  }
  return webpSupported
}

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  // createImageBitmap applique l'orientation EXIF (photos prises en portrait) sans charger un <img>.
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions)
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() }
    } catch { /* repli sur <img> ci-dessous (ex. anciens Safari) */ }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = "async"
    img.src = url
    await img.decode()
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) }
  } catch (e) {
    URL.revokeObjectURL(url)
    throw e
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

/**
 * Renvoie une version allégée de la photo (1920 px max, WebP ou JPEG).
 * En cas de format illisible par le navigateur (ex. HEIC hors Safari) ou si le résultat
 * n'est pas plus léger, la photo d'origine est renvoyée : l'envoi n'est jamais bloqué,
 * le serveur recompresse de toute façon.
 */
export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || /gif|svg/i.test(file.type)) return file
  let decoded: Awaited<ReturnType<typeof decode>> | null = null
  try {
    decoded = await decode(file)
    const { width, height } = decoded
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
    if (scale === 1 && file.size < SKIP_UNDER_BYTES) return file

    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    const ctx = canvas.getContext("2d")
    if (!ctx) return file
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(decoded.source, 0, 0, canvas.width, canvas.height)

    const type = canEncodeWebp() ? "image/webp" : "image/jpeg"
    const blob = await toBlob(canvas, type, QUALITY)
    canvas.width = canvas.height = 0 // libère la mémoire tout de suite (iPhone)
    if (!blob || blob.size >= file.size) return file

    const base = file.name.replace(/\.[^.]+$/, "") || "photo"
    const ext = blob.type === "image/webp" ? "webp" : "jpg"
    return new File([blob], `${base}.${ext}`, { type: blob.type, lastModified: Date.now() })
  } catch {
    return file
  } finally {
    decoded?.close()
  }
}

/** Compresse plusieurs photos, 2 à la fois pour ne pas saturer la mémoire des téléphones. */
export async function compressImages(files: File[], onProgress?: (done: number, total: number) => void): Promise<File[]> {
  const out: File[] = new Array(files.length)
  let next = 0
  let done = 0
  const worker = async () => {
    while (next < files.length) {
      const i = next++
      out[i] = await compressImage(files[i])
      done++
      onProgress?.(done, files.length)
    }
  }
  await Promise.all([worker(), worker()])
  return out
}

// Aperçus : une seule URL par fichier, au lieu d'en recréer une à chaque rendu du formulaire
// (ce qui forçait le navigateur à redécoder toutes les photos à chaque frappe au clavier).
const previewUrls = new WeakMap<Blob, string>()
export function previewUrl(file: Blob): string {
  let url = previewUrls.get(file)
  if (!url) {
    url = URL.createObjectURL(file)
    previewUrls.set(file, url)
  }
  return url
}
export function releasePreview(file: Blob) {
  const url = previewUrls.get(file)
  if (url) {
    URL.revokeObjectURL(url)
    previewUrls.delete(file)
  }
}
