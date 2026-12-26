"use client"

import { Fragment, useState, useEffect, useMemo, useRef } from "react"
import { useParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import {
  ArrowLeft, MapPin, BedDouble, Square, Heart, Share2,
  Phone, Mail, User, Check, Building2, Car, Wind, Sun,
  Warehouse, Archive, ParkingCircle, DoorOpen, Flower2, Cctv, Waves, X, Layers, Users, FileText, Handshake,
  Factory, Key, Zap, Truck, Shield, Ruler, LayoutGrid, Store, Search, Play, Images,
  Star, Mountain, Droplet, ChevronDown, ChevronLeft, ChevronRight, MessageSquare, CircleAlert
} from "lucide-react"
import { AMENITIES_DATA } from "@/data/amenities"
import { PROPERTY_TYPES } from "@/data/propertyTypes"
import { usePropertyTypeLabel, useLocalizedPlaceName, useLocalizedContent } from "@/lib/typeLabels"
import { Link, useRouter } from "@/i18n/navigation"
import { cn } from "@/lib/utils"
import { ScrollingTitle } from "@/components/ScrollingTitle"
import { FitText } from "@/components/FitText"
import { CenterToast } from "@/components/CenterToast"

  // Helper for Image URLs
  const getImageUrl = (url: string) => {
      if (!url) return null;
      if (url.startsWith('http')) return url;
      // Fix Windows backslashes to forward slashes, et retire le(s) slash(es) de tête pour
      // éviter un double slash après le domaine (ex: agencyLogoUrl stocké en "/uploads/...").
      const cleanUrl = url.replace(/\\/g, '/').replace(/^\/+/, '');
      return `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/${cleanUrl}`;
  }
  const getIcon = (iconName: string) => {
  const icons: any = { Flower2, Cctv, Sun, Waves, Car, Wind, Warehouse, Archive, ParkingCircle, DoorOpen }
  return icons[iconName] || Check
}

  // Certaines annonces plus anciennes ont stocké des sélections multiples (Gaz, Assainissement...)
  // comme une chaîne concaténée sans séparateur (ex: "INDUSTRIELVILLEAUCUN") au lieu d'un tableau.
  // On répare l'affichage en la redécoupant contre la liste des valeurs possibles connues.
  const splitEnumValues = (value: any, knownValues: string[]): string[] => {
      if (!value) return [];
      if (Array.isArray(value)) return value;
      if (typeof value !== 'string') return [];
      if (knownValues.includes(value)) return [value];
      const matches: string[] = [];
      let rest = value;
      while (rest.length > 0) {
          const found = knownValues.find((v) => rest.startsWith(v));
          if (!found) break;
          matches.push(found);
          rest = rest.slice(found.length);
      }
      return rest.length === 0 && matches.length > 0 ? matches : [value];
  }

const LABELS: any = {
    // State
    NEW: "Neuf / Première main",
    GOOD: "Bon état",
    RENOVATED: "Rénové",
    TO_RENOVATE: "A rénover",
    UNDER_CONSTRUCTION: "En construction",
    
    // Usage
    HABITATION: "Habitation",
    PROFESSIONAL: "Professionnel / Bureau",
    COMMERCIAL: "Commercial",

    // Cadre et mode de vie (buildingUsageTypes, choix multiple) + Usage / Type d'accès (usageType, choix unique)
    QUARTIER_OUVERT: "Quartier classique",
    RESIDENCE_CLOTUREE: "Résidence clôturée",
    PROMOTION_IMMOBILIERE: "Promotion immobilière",
    
    // Bathroom
    italian_shower: "Douche Italienne",
    bathtub: "Baignoire",
    both: "Les deux",
    none: "Non spécifié",

    // Kitchen
    OPEN: "Ouverte",
    CLOSED: "Fermée",
    SEMI_OPEN: "Semi-ouverte",
    KITCHEN_EQUIPPED: "Cuisine Équipée",
    KITCHEN_SEMI_EQUIPPED: "Semi-équipée",
    KITCHEN_EMPTY: "Vide",
    KITCHEN_OPEN: "Ouverte (Américaine)",
    KITCHEN_CLOSED: "Fermée",
    KITCHEN_ISLAND: "Avec Ilot",
    
    // Heating/AC
    HEATING_CENTRAL: "Chauffage Central",
    HEATING_GAS: "Chauffage à Gaz",
    HEATING_ELEC: "Chauffage Électrique",
    HEATING_FLOOR: "Chauffage au Sol",
    AC_CENTRAL: "Climatisation Centrale",
    AC_SPLIT: "Split System",
    
    // Counters
    INDIVIDUAL: "Individuel",
    COLLECTIVE: "Collectif",
    
    // Categories (Images) - Résidentiel
    bedrooms: "Chambres",
    bathrooms: "Salles de bain & WC",
    kitchen: "Cuisine",
    exterior: "Extérieur",
    common: "Espaces communs",
    other: "Autres",
    general: "Général",
    // Categories (Images) - Industriel
    equipements: "Équipements",
    bureaux: "Bureaux et Annexes",
    hebergement: "Hébergement",
    espaces_communs: "Espaces Communs",
    autres: "Autres",
    non_classees: "Autres",
    // Industrial labels
    MURS_NUS: "Murs nus (Vide)",
    EQUIPEE: "Équipée (Clé en main)",
    NEUF: "Neuf",
    BON_ETAT_MARCHE: "Bon état",
    ANCIEN: "Ancien (À réviser)",
    PLAIN_PIED: "Plain-pied (RDC)",
    ETAGES: "À étages",
    ZONE_INDUSTRIELLE: "Zone industrielle (ZI/ZAC)",
    ZONE_URBAINE: "Zone urbaine (Ville)",
    SEMI_REMORQUE: "Semi-remorque (40 T)",
    CAMIONNETTE: "Camionnette (3.5 T)",
    PETIT_PORTEUR: "Petit porteur (10T)",
    QUAI_DECHARGEMENT: "Quai de déchargement",
    ENTREE_PLAIN_PIED: "Entrée de plain-pied",
    VESTIAIRES: "Vestiaires",
    REFECTOIRE: "Réfectoire",
    SANITAIRES_HF: "Sanitaires H/F",
    LOGEMENT_FONCTION: "Logement",
    DORTOIRS: "Dortoirs",
    POSTE_GARDE: "Poste de garde",
    CLOTURE_MACONNEE: "Clôture maçonnée",
    CAMERAS: "Caméras",
    INDUSTRIEL: "Industriel",
    VILLE: "De ville",
    AUCUN: "Aucun",
    RESEAU_ADE: "Réseau ADE",
    FORAGE: "Forage",
    BACHE_EAU: "Bâche à eau",
    RESEAU_PUBLIC: "Réseau public",
    FOSSE_INDUSTRIELLE: "Fosse septique",
    RIA: "R.I.A",
    SPRINKLERS: "Sprinklers",
    COLONNES_SECHES: "Colonnes sèches",
    MOTOPOMPE: "Motopompe",
    AGROALIMENTAIRE: "Agroalimentaire",
    PHARMACEUTIQUE_COSMETIQUE: "Pharmaceutique / Cosmétique",
    CHIMIQUE: "Chimique",
    MATERIAUX_CONSTRUCTION: "Matériaux de construction",
    PLASTURGIE_EMBALLAGE: "Plasturgie & Emballage",
    SIDERURGIE_METALLURGIE: "Sidérurgie & Métallurgie",
    TEXTILE_CUIR: "Textile & Cuir",
    ELECTROMENAGER_ELECTRONIQUE: "Électroménager & Électronique",
    MECANIQUE_AUTOMOBILE: "Mécanique & Automobile",
    RECYCLAGE_ENVIRONNEMENT: "Recyclage & Environnement",
    PAPIER_EDITION: "Papier & Édition",
    AUTRE_ACTIVITE: "Autre activité",

    // Chambre froide - Secteurs
    AGROALIMENTAIRE_CF: "Agroalimentaire",
    GLACES_SURGELES: "Glaces & Surgelés",
    PHARMACEUTIQUE_CF: "Pharmaceutique",
    CHIMIQUE_CF: "Chimique",
    HORTICOLE_AGRICOLE: "Horticole & Agricole",
    AUTRE_CF: "Autre activité",
    // Chambre froide - Structure
    CELLULE_UNIQUE: "Cellule unique (Une seule chambre)",
    COMPLEXE_FRIGORIFIQUE: "Plusieurs cellules (Complexe frigorifique)",
    // Chambre froide - Zone déchargement
    QUAI_NIVELEUR_SAS: "Quai niveleur SAS étanche",
    QUAI_SIMPLE: "Quai simple",
    PLAIN_PIED_DECHARGT: "Plain-pied",
    // Chambre froide - Traçabilité
    ENREGISTREUR_T24: "Enregistreur T° H24",
    SYSTEME_ALERTE_SMS: "Système d'alerte SMS",
    // Chambre froide - Technique froid
    SOL_CHAUFFANT: "Sol chauffant (Anti-gel dalle)",
    DEGIVRAGE_AUTO: "Dégivrage automatique",
    // Chambre froide - Mode de gestion
    SANS_GESTION: "Sans gestion (Murs seuls)",
    AVEC_GESTION: "Avec gestion (Service complet)",
    // Chambre froide - Flexibilité
    SURFACE_DEDIEE: "Surface dédiée",
    CO_STOCKAGE: "Co-stockage",
    // Chambre froide - Type de froid
    POSITIF: "Positif",
    NEGATIF: "Négatif",
    ULTRA_FROID: "Ultra Froid",
    // Chambre froide - Mode de diffusion
    FROID_VENTILE: "Froid Ventilé",
    FROID_STATIQUE: "Froid Statique",
    // Chambre froide - Durée engagement
    ANNUELLE: "Annuelle (Bail long terme)",
    MENSUELLE_HEBDO: "Mensuelle / Hebdomadaire",
    JOURNEE_SPOT: "À la journée (Stockage Spot)",
    // Logistique verticale
    RAMPE: "Rampe d'accès",
    MONTE_CHARGE: "Monte-charge",

    // Terrain
    PLAT: "Plat",
    EN_PENTE: "En pente",
    ACCIDENTE: "Accidenté",
    LOTISSEMENT_CLASSIQUE: "Lotissement classique",
    COOPERATIVE_IMMOBILIERE: "Coopérative immobilière",
    RESIDENCE_FERMEE: "Résidence fermée",
    ACTE_PROPRIETE: "Acte de propriété (Notarié)",
    LIVRET_FONCIER: "Livret foncier",
    CERTIFICAT_URBANISME: "Certificat d'urbanisme",
    PERMIS_CONSTRUIRE: "Permis de construire",
    PLAN_MASSE: "Plan de masse",
    EAU: "Eau (ADE)",
    ELECTRICITE: "Électricité (Sonelgaz)",
    ASSAINISSEMENT: "Assainissement",
    INTERNET: "Internet / Fibre",
    // Terrain photo categories
    vue_generale: "Vue générale",
    environnement: "Environnement",

    // Hangar - Usage
    STOCKAGE_LOGISTIQUE: "Stockage",
    PRODUCTION_INDUSTRIEL: "Production",

    // Terrain Agricole
    M2: "m²", HA: "Hectare (ha)", DOUNEM: "Dounem",
    MARAICHAGE: "Maraîchage", ARBORICULTURE: "Arboriculture fruitière", VITICULTURE: "Viticulture",
    CEREALES: "Céréales", ELEVAGE: "Élevage", APICULTURE: "Apiculture", SERRES: "Serres / hors-sol",
    PUITS: "Puits", CANAL_IRRIGATION: "Canal d'irrigation", BARRAGE_RETENUE: "Barrage / retenue d'eau",
    BASSIN_COLLECTE: "Bassin de collecte",
    NORD: "Nord", SUD: "Sud", EST: "Est", OUEST: "Ouest",
    NORD_EST: "Nord-Est", NORD_OUEST: "Nord-Ouest", SUD_EST: "Sud-Est", SUD_OUEST: "Sud-Ouest",
    ELEVE: "Élevé", MOYEN: "Moyen", FAIBLE: "Faible",

    // Showroom
    MODERNE: "Moderne / Contemporain", CLASSIQUE: "Classique / Traditionnel",
    INDUSTRIEL_STYLE: "Industriel (Loft)", HAUSSMANNIEN: "Haussmannien / Prestige",
    BETON_ARME: "Béton armé", STRUCTURE_METALLIQUE: "Structure métallique",

    // Local Commercial
    GALERIE_MARCHANDE: "Galerie marchande / Centre commercial",
    RUE_COMMERCANTE: "Rue commerçante",
    ZONE_ACTIVITE: "Zone d'activité commerciale",
    MARCHE: "Marché / souk",
    COMMERCIALE: "Zone commerciale", RESIDENTIELLE: "Zone résidentielle",
    MAGASIN_VENTE: "Magasin de vente / Boutique",
    SHOWROOM_USAGE: "Showroom / Exposition", DEPOT_VENTE: "Dépôt-vente / Stockage",
    PHARMACIE: "Pharmacie", ALIMENTATION: "Alimentation générale",
    CAFE_RESTAURANT: "Café / Restaurant", BUREAU: "Bureau / Cabinet",

    // Bloc Administratif
    OPEN_SPACE: "Open-space (bureaux paysagers)", CLOISONNE: "Bureaux cloisonnés",
    AMOVIBLE: "Amovible (modulable)", FIXE: "Fixe", VITRE: "Vitré",
    FIBRE_OPTIQUE: "Fibre optique", ADSL_VDSL: "ADSL / VDSL", PAS_RESEAU: "Pas de réseau",
    CABLEE: "Câblée (RJ45)", WIFI: "Wi-Fi",
    ARMOIRE_SERVEUR: "Armoire serveur", DATA_ROOM: "Data room / Salle serveurs",
    GROUPE_ELECTROGENE: "Groupe électrogène", ONDULEUR_UPS: "Onduleur (UPS)",

    // Heating & AC Types
    CENTRAL: "Central",
    SOL: "Au Sol",
    GAZ: "À Gaz",
    SPLIT: "Split",
    NONE: "Sans",
    SANS: "Sans",
};

export default function AnnounceDetailsPage() {
  const t = useTranslations("AnnounceDetail")
  const lcName = useLocalizedContent()
  const ptLabel = usePropertyTypeLabel()
  const place = useLocalizedPlaceName()
  const tL = useTranslations("AnnounceDetailLabels")
  // Résout un id d'enum stocké en base vers son libellé traduit ; repli sur la map FR locale LABELS.
  const L = (id: any): any => (id != null && tL.has(String(id)) ? tL(String(id)) : ((LABELS as any)[id] ?? id))
  // Fiche Hôtel : mêmes groupes de traduction que le dépôt (DepositOptions.HTL_*), pour ne jamais
  // désynchroniser les libellés entre la saisie et la lecture (même pattern que PropertyCard.tsx).
  const tDep = useTranslations("DepositOptions")
  const htlLabel = (group: string, id: string): string => tDep.has(`${group}.${id}.label`) ? tDep(`${group}.${id}.label`) : id
  const params = useParams()
  const router = useRouter()
  const [announce, setAnnounce] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [showGallery, setShowGallery] = useState(false)
  const [selectedContactIndex, setSelectedContactIndex] = useState(0)
  // Menu des canaux (appel, e-mail, WhatsApp, Viber, Telegram) d'un numéro : s'ouvre au CLIC sur le
  // numéro avec une petite animation (retour client du 08/11/2026 — avant : au survol, inaccessible
  // sur mobile). Fermé au clic extérieur ou sur Échap.
  const [openContactMenu, setOpenContactMenu] = useState<number | null>(null)
  useEffect(() => {
    if (openContactMenu === null) return
    const onPointer = (e: PointerEvent) => {
      if (!(e.target as HTMLElement)?.closest?.('[data-contact-menu]')) setOpenContactMenu(null)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenContactMenu(null) }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [openContactMenu])

  // Favori / partage — posés SUR la photo (retour client du 08/11/2026) pour laisser toute la ligne au
  // titre. Le favori réutilise l'API des cartes (POST /favorites/:id bascule) ; l'état initial vient
  // de /favorites/me. Partage : feuille native du téléphone, sinon copie du lien.
  const [isFavorite, setIsFavorite] = useState(false)
  const [pageToast, setPageToast] = useState<string | null>(null)
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (!token || !params?.id) return
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/favorites/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : []))
      .then((list: any[]) => setIsFavorite(Array.isArray(list) && list.some((f) => String(f.announceId) === String(params.id))))
      .catch(() => {})
  }, [params?.id])
  const toggleFavorite = async () => {
    const token = localStorage.getItem('token')
    if (!token) { setPageToast(t('loginToFavorite')); return }
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/favorites/${params.id}`, { method: 'POST', headers: { Authorization: `Bearer ${token}` } })
      if (!res.ok) throw new Error(String(res.status))
      const data = await res.json().catch(() => null)
      setIsFavorite((v) => (data?.status ? data.status === 'added' : !v))
    } catch {
      setPageToast(t('favError'))
    }
  }
  const shareAnnounce = async () => {
    const url = window.location.href
    try {
      if (navigator.share) { await navigator.share({ title: document.title, url }); return }
    } catch (e: any) {
      if (e?.name === 'AbortError') return
    }
    try {
      await navigator.clipboard.writeText(url)
      setPageToast(t('linkCopied'))
    } catch {
      setPageToast(url)
    }
  }

  const [isContactModalOpen, setIsContactModalOpen] = useState(false)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [reportReason, setReportReason] = useState("")
  const [reportSent, setReportSent] = useState(false)
  const [reportSending, setReportSending] = useState(false)
  const [reportError, setReportError] = useState("")
  const [boutiqueAnnounces, setBoutiqueAnnounces] = useState<any[]>([])

  // Messagerie interne — le bouton "Envoyer un message" poste un vrai Message (nécessite d'être
  // connecté, contrairement au signalement qui tolère l'anonyme) ; l'annonceur le retrouve dans
  // /profile/messages.
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [messageContent, setMessageContent] = useState("")
  const [messageSending, setMessageSending] = useState(false)
  const [messageSent, setMessageSent] = useState(false)
  const [messageError, setMessageError] = useState("")
  // Sur sa propre annonce, un clic sur « Envoyer un message » affiche une bulle d'explication qui se
  // ferme toute seule (au lieu d'un texte permanent sous le bouton).
  const [ownHintOpen, setOwnHintOpen] = useState(false)
  useEffect(() => {
    if (!ownHintOpen) return
    const id = setTimeout(() => setOwnHintOpen(false), 3500)
    return () => clearTimeout(id)
  }, [ownHintOpen])

  useEffect(() => {
    try {
      const userStr = localStorage.getItem('user')
      if (userStr) setCurrentUserId(JSON.parse(userStr)?.id ?? null)
    } catch {}
  }, [])

  const allImages = announce?.property?.images || [];
  
  // Find the main image
  const mainImageIndex = allImages.findIndex((img: any) => img.isMain);
  
  // Reorder images to put main image first if it exists
  const orderedAllImages = [...allImages];
  if (mainImageIndex > 0) {
      const mainImg = orderedAllImages.splice(mainImageIndex, 1)[0];
      orderedAllImages.unshift(mainImg);
  }

  // Re-group for categories but use ordered images
  const imagesByCategory = orderedAllImages.reduce((acc: any, img: any) => {
    const cat = img.category || 'general';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(img);
    return acc;
  }, {});

  const [activeTab, setActiveTab] = useState('ALL')
  
  const displayImages = activeTab === 'ALL' ? orderedAllImages : (imagesByCategory[activeTab] || []);

  let videosList: string[] = [];
  try {
      if (announce?.property?.videos) {
          videosList = JSON.parse(announce.property.videos);
      }
  } catch (e) {
      console.error("Failed to parse videos", e);
  }

  // Média principal — mélange photos + vidéos (vidéo de couverture en tête si le déposant en a
  // choisi une), pour un slot "image" qui défile rapidement entre les deux, comme demandé.
  const coverVideoIndex: number | null = typeof announce?.property?.coverVideoIndex === 'number' ? announce.property.coverVideoIndex : null
  const mediaList = useMemo(() => {
    const photos = orderedAllImages.map((img: any) => ({ type: 'photo' as const, url: img.url }))
    const videos = videosList.map((v) => ({ type: 'video' as const, url: v }))
    if (coverVideoIndex !== null && videos[coverVideoIndex]) {
      const cover = videos[coverVideoIndex]
      const rest = videos.filter((_, i) => i !== coverVideoIndex)
      return [cover, ...photos, ...rest]
    }
    return [...photos, ...videos]
  }, [orderedAllImages, videosList.join('|'), coverVideoIndex])

  const [heroIndex, setHeroIndex] = useState(0)
  const heroPausedUntil = useRef(0)
  useEffect(() => {
    setHeroIndex(0)
    if (mediaList.length <= 1) return
    const id = setInterval(() => {
      if (Date.now() < heroPausedUntil.current) return
      setHeroIndex((i) => (i + 1) % mediaList.length)
    }, 3500)
    return () => clearInterval(id)
  }, [mediaList.length, announce?.id])

  // Flèches gauche/droite sur la photo principale : le défilement automatique se met en pause 8 s
  // pour laisser le temps de regarder la photo choisie.
  const stepHero = (dir: 1 | -1) => {
    heroPausedUntil.current = Date.now() + 8000
    setHeroIndex((i) => (i + dir + mediaList.length) % mediaList.length)
  }
  // Le clic ouvre le plein écran sur la photo affichée (la première si c'est une vidéo).
  const openGalleryAtHero = () => {
    const url = mediaList[heroIndex]?.url
    setActiveTab('ALL')
    setActiveImage(Math.max(0, orderedAllImages.findIndex((img: any) => img.url === url)))
    setShowGallery(true)
  }

  // Filter State
  const [filters, setFilters] = useState({
    sortBy: 'LAST_MODIFIED_DATE_DESC',
    transactionType: 'RENTAL',
    realEstateCategory: '',
    propertyType: '',
    wilaya: '',
    commune: '',
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
    nbPieces: ''
  })

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (filters.transactionType) params.append('transactionType', filters.transactionType)
    if (filters.realEstateCategory) params.append('realEstateCategory', filters.realEstateCategory)
    if (filters.propertyType) params.append('propertyType', filters.propertyType)
    if (filters.wilaya) params.append('wilaya', filters.wilaya)
    if (filters.commune) params.append('commune', filters.commune)
    if (filters.minPrice) params.append('minPrice', filters.minPrice)
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice)
    if (filters.minArea) params.append('minArea', filters.minArea)
    if (filters.maxArea) params.append('maxArea', filters.maxArea)
    if (filters.nbPieces) params.append('nbPieces', filters.nbPieces)
    if (filters.sortBy) params.append('sortBy', filters.sortBy)
    
    // Redirect to listing page with params
    router.push(`/announces?${params.toString()}`)
  }

  useEffect(() => {
    const fetchAnnounce = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/announces/${params.id}`)
        if (response.ok) {
          const data = await response.json()
          setAnnounce(data)
          if (data?.user?.userType === 'SOCIETE' && data?.user?.id) {
            try {
              const boutiqueRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/announces/user/${data.user.id}`)
              if (boutiqueRes.ok) {
                const boutiqueData = await boutiqueRes.json()
                setBoutiqueAnnounces(boutiqueData.filter((a: any) => a.id !== data.id).slice(0, 4))
              }
            } catch {}
          }
        }
      } catch (error) {
        console.error("Error fetching announce:", error)
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchAnnounce()
    }
  }, [params.id])

  // Suivi par canal (repris dans "Mes statistiques" du propriétaire de l'annonce) — appelé au
  // clic sur chaque bouton de contact.
  const trackContact = (channel: 'CALL' | 'WHATSAPP' | 'TELEGRAM' | 'VIBER' | 'EMAIL') => {
    if (!params.id) return
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/announces/${params.id}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel }),
      keepalive: true,
    }).catch(() => {})
  }

  const sendMessage = async () => {
    if (!messageContent.trim() || !announce?.user?.id) return
    setMessageSending(true)
    setMessageError("")
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('NO_TOKEN')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ receiverId: announce.user.id, announceId: announce.id, content: messageContent.trim() }),
      })
      if (!res.ok) throw new Error()
      setMessageSent(true)
    } catch {
      setMessageError(t("messageErrorGeneric"))
    } finally {
      setMessageSending(false)
    }
  }

  const sendReport = async () => {
    if (!reportReason || !params.id) return
    setReportSending(true)
    setReportError("")
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/announces/${params.id}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ reason: reportReason }),
      })
      if (!res.ok) throw new Error()
      setReportSent(true)
    } catch {
      setReportError(t("reportError"))
    } finally {
      setReportSending(false)
    }
  }

  if (loading) return <div className="min-h-screen bg-gray-50 dark:bg-transparent text-gray-500 dark:text-white/60 flex items-center justify-center">{t("loading")}</div>
  if (!announce) return <div className="min-h-screen bg-gray-50 dark:bg-transparent text-gray-500 dark:text-white/60 flex items-center justify-center">{t("notFound")}</div>

  const property = announce.property
  const images = property.images || []
  const parseAmenitiesIds = (raw: any): string[] => {
    if (!raw) return []
    if (Array.isArray(raw)) return raw.map((x) => String(x))
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw)
        return parseAmenitiesIds(parsed)
      } catch {
        return []
      }
    }
    if (typeof raw === "object") {
      const out: string[] = []
      for (const v of Object.values(raw as Record<string, any>)) {
        if (Array.isArray(v)) out.push(...v.map((x) => String(x)))
      }
      return out
    }
    return []
  }

  const amenitiesIds = parseAmenitiesIds(property.amenities)

  // Parse specific amenities categories based on JSON structure in DB
  let kitchenEquipments: string[] = [];
  let bathroomTypes: string[] = [];
  let securityFeatures: string[] = [];
  let connectivityFeatures: string[] = [];
  let exteriorFeatures: string[] = [];
  let buildingUsageTypes: string[] = [];
  let buildingTypology: any = null;
  let industrialFactory: any = null;
  let coldRoom: any = null;
  let hangar: any = null;
  let terrain: any = null;
  let showroom: any = null;
  let local: any = null;
  let bloc: any = null;
  let hotel: any = null;
  
  if (property.amenities) {
      try {
          // It could be a stringified JSON string, or already parsed object depending on API
          let parsedAmenities = property.amenities;
          if (typeof property.amenities === 'string') {
             let jsonStr = property.amenities.trim();
             try {
                parsedAmenities = JSON.parse(jsonStr);
             } catch (e) {
                // Try to recover truncated JSON object
                if (jsonStr.startsWith('{') && !jsonStr.endsWith('}')) {
                    try {
                        const lastValidBracket = jsonStr.lastIndexOf(']');
                        if (lastValidBracket > 0) {
                            jsonStr = jsonStr.substring(0, lastValidBracket + 1) + '}';
                            parsedAmenities = JSON.parse(jsonStr);
                        }
                    } catch (innerE) {
                        console.error("Failed to recover amenities JSON string", innerE);
                    }
                }
             }
          }
          
          if (parsedAmenities && typeof parsedAmenities === 'object') {
              if (parsedAmenities.kitchenEquipment && Array.isArray(parsedAmenities.kitchenEquipment)) {
                  kitchenEquipments = parsedAmenities.kitchenEquipment;
              }
              
              if (parsedAmenities.bathroomType) {
                  if (Array.isArray(parsedAmenities.bathroomType)) {
                      bathroomTypes = parsedAmenities.bathroomType;
                  } else if (typeof parsedAmenities.bathroomType === 'string') {
                      bathroomTypes = [parsedAmenities.bathroomType];
                  }
              }

              if (parsedAmenities.securityFeatures && Array.isArray(parsedAmenities.securityFeatures)) {
                  securityFeatures = parsedAmenities.securityFeatures;
              }
              
              if (parsedAmenities.connectivity && Array.isArray(parsedAmenities.connectivity)) {
                  connectivityFeatures = parsedAmenities.connectivity;
              }

              if (parsedAmenities.exteriorFeatures && Array.isArray(parsedAmenities.exteriorFeatures)) {
                  exteriorFeatures = parsedAmenities.exteriorFeatures;
              } else if (parsedAmenities.exterior && Array.isArray(parsedAmenities.exterior)) {
                  exteriorFeatures = parsedAmenities.exterior;
              }
              
              if (parsedAmenities.buildingTypology && typeof parsedAmenities.buildingTypology === 'object') {
                  buildingTypology = parsedAmenities.buildingTypology;
              }

              if (parsedAmenities.buildingUsageTypes && Array.isArray(parsedAmenities.buildingUsageTypes)) {
                  buildingUsageTypes = parsedAmenities.buildingUsageTypes;
              }

              if (parsedAmenities.industrialFactory && typeof parsedAmenities.industrialFactory === 'object') {
                  industrialFactory = parsedAmenities.industrialFactory;
              }

              if (parsedAmenities.coldRoom && typeof parsedAmenities.coldRoom === 'object') {
                  coldRoom = parsedAmenities.coldRoom;
              }

              if (parsedAmenities.hangar && typeof parsedAmenities.hangar === 'object') {
                  hangar = parsedAmenities.hangar;
              }

              if (parsedAmenities.terrain && typeof parsedAmenities.terrain === 'object') {
                  terrain = parsedAmenities.terrain;
              }

              if (parsedAmenities.showroom && typeof parsedAmenities.showroom === 'object') {
                  showroom = parsedAmenities.showroom;
              }

              if (parsedAmenities.local && typeof parsedAmenities.local === 'object') {
                  local = parsedAmenities.local;
              }

              if (parsedAmenities.bloc && typeof parsedAmenities.bloc === 'object') {
                  bloc = parsedAmenities.bloc;
              }

              if (parsedAmenities.hotel && typeof parsedAmenities.hotel === 'object') {
                  hotel = parsedAmenities.hotel;
              }
          }
      } catch (e) {
          console.error("Failed to parse amenities for specific categories", e);
      }
  }

  // Helper to map equipment IDs to labels
  const getEquipmentLabel = (id: string) => {
      const map: any = {
          plates: "Plaques",
          oven: "Four",
          hood: "Hotte",
          dishwasher: "Lave-vaisselle",
          microwave: "Micro-onde",
          fridge: "Frigo",
          washing_machine: "Machine à laver",
          no_appliances: "Vide",
          // Security
          cameras: "Caméras",
          alarm: "Alarme",
          guard: "Gardiennage 24/7",
          intercom: "Interphone",
          digicode: "Digicode",
          // Connectivity
          fiber: "Fibre",
          adsl: "ADSL",
          phone_line: "Ligne fixe",
          // Exterior
          garden: "Jardin",
          terrace: "Terrasse",
          balcony: "Balcon",
          elevator: "Ascenseur",
          pool: "Piscine",
          playground: "Espace de jeux",
          barbecue: "Barbecue"
      };
      return map[id] || id;
  };

  // Helper to filter amenities
  const getAmenitiesList = (sourceList: any[]) => {
    return sourceList.filter(item => amenitiesIds.includes(item.id))
  }

  const conveniences = getAmenitiesList(AMENITIES_DATA.conveniences)
  const heaters = getAmenitiesList(AMENITIES_DATA.heaters)
  const kitchens = getAmenitiesList(AMENITIES_DATA.kitchens)
  const otherPieces = getAmenitiesList(AMENITIES_DATA.otherPieces)
  const advantages = getAmenitiesList(AMENITIES_DATA.advantages)

  // Helper to determine if we should show Villa-specific layout
  const isVilla = announce?.property?.propertyType === 'VILLA' || announce?.property?.propertyType === 'Villa' || announce?.property?.propertyType === 'villa';
  const normalizedTransactionType = (() => {
      const t = typeof announce?.type === "string" ? announce.type.toUpperCase() : ""
      if (t === "VENTE") return "SALE"
      if (t === "LOCATION") return "RENTAL"
      return t
  })()
  const isRental = normalizedTransactionType === 'RENTAL';
  const isVillaRental = isVilla && isRental;
  const isSale = normalizedTransactionType === 'SALE';
  const normalizedState = typeof property?.state === "string" ? property.state.toUpperCase() : ""
  const isSaleVillaDemolition = isSale && isVilla && (normalizedState === "A_DEMOLIR" || normalizedState.includes("DEMOLIR"))
  
  const normalizedPropertyType = typeof property.propertyType === "string" ? property.propertyType.toUpperCase() : "";
  const isFactoryRental = normalizedPropertyType === "USINE"
  const isColdRoomRental = normalizedPropertyType === "CHAMBRE_FROIDE"
  const isHangarRental = normalizedPropertyType === "HANGAR"
  const isHotelRental = isRental && normalizedPropertyType === "HOTEL"
  const isTerrainRental = (normalizedPropertyType === "TERRAIN_RESIDENTIEL" || normalizedPropertyType === "TERRAIN_INDUSTRIEL")
  const isTerrainAgricoleProperty = normalizedPropertyType === "TERRAIN_AGRICOLE"
  const isTerrainTouristiqueProperty = normalizedPropertyType === "TERRAIN_TOURISTIQUE"
  const isIndustrialRental = isFactoryRental || isColdRoomRental || isHangarRental
  const isSpecialRental = isIndustrialRental || isTerrainRental || isTerrainTouristiqueProperty || isTerrainAgricoleProperty
  const isVillaLevel = normalizedPropertyType === "NIVEAU_VILLA" || normalizedPropertyType === "NIVEAU_VILLA_COMMERCIAL"
  const isShowroomProperty = normalizedPropertyType === "SHOWROOM"
  const isLocalCommercialProperty = normalizedPropertyType === "LOCAL_COMMERCIAL"
  const isBlocAdministratifProperty = normalizedPropertyType === "BLOC_ADMINISTRATIF"
  const isSaleBuildingDemolition =
      isSale &&
      normalizedPropertyType === "IMMEUBLE_RESIDENTIEL" &&
      (normalizedState === "A_DEMOLIR" || normalizedState.includes("DEMOLIR"))
  const isSaleDemolition = isSaleVillaDemolition || isSaleBuildingDemolition
  const propertyTypeLabel = ptLabel(normalizedPropertyType, PROPERTY_TYPES.find((t) => t.id === normalizedPropertyType)?.label || property.propertyType);
  const hasElevator = exteriorFeatures.includes("elevator");
  const displayArea = property.area ?? property.habitableArea ?? property.builtArea ?? property.landArea;
  const formatUnitFloor = (v: any) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return String(v);
      const i = Math.trunc(n);
      if (i === 0) return t('adGf');
      if (i === 1) return "1er";
      return `${i}ème`;
  }

  const formatFloorsLabel = (v: any) => {
      const n = Number(v)
      if (!Number.isFinite(n)) return t('adFloorsMany')
      return n === 1 ? t('adFloorOne') : t('adFloorsMany')
  }
  
  const isOwnAnnounce = currentUserId !== null && currentUserId === announce.user?.id
  const contactAdvertiser = () => {
    if (isOwnAnnounce) setOwnHintOpen(true)
    else setIsContactModalOpen(true)
  }
  const advertiserActionClass = "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-[11px] sm:text-xs font-bold leading-tight whitespace-nowrap transition-colors"

  const tagBaseClass = "inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold leading-none";
  const tagNeutralClass = `${tagBaseClass} bg-white dark:bg-white/5 text-gray-700 dark:text-white/70 border-gray-200 dark:border-white/10`;
  const tagPrimaryClass = `${tagBaseClass} bg-[#00BFA6]/10 text-[#007B73] border-[#00BFA6]/25`;

  const legalDocuments = (() => {
      const v: any = (property as any)?.legalDocuments
      if (!v) return []
      if (Array.isArray(v)) return v.filter(Boolean).map(String)
      if (typeof v === "string") {
          const s = v.trim()
          if (!s) return []
          try {
              const j = JSON.parse(s)
              if (Array.isArray(j)) return j.filter(Boolean).map(String)
          } catch {}
          if (s.includes(",")) return s.split(",").map(x => x.trim()).filter(Boolean)
          return [s]
      }
      return []
  })()

  const getLegalDocumentLabel = (id: string) => {
      const up = String(id || "").toUpperCase()
      if (up.includes("ACTE")) return t('adDocActe')
      if (up.includes("LIVRET")) return t('adDocLivret')
      if (up.includes("CONFORM")) return t('adDocConform')
      return L(id)
  }

  const acceptsBankCreditValue: any = (property as any)?.acceptsBankCredit ?? (announce as any)?.acceptsBankCredit
  const acceptsBankCreditLabel =
      acceptsBankCreditValue === "YES" ? t('f019') :
      acceptsBankCreditValue === "NO" ? t('adNo') :
      acceptsBankCreditValue === "NO_PREFERENCE" ? t('adNoPref') :
      acceptsBankCreditValue ? String(acceptsBankCreditValue) : t('f014')

  const toIntlDigits = (raw: string) => {
      const digits = String(raw || "").replace(/\D/g, "")
      if (!digits) return ""
      if (digits.startsWith("2130")) return "213" + digits.slice(4)
      if (digits.startsWith("213")) return digits
      if (digits.startsWith("0")) return "213" + digits.slice(1)
      return digits
  }
  const formatDisplayPhone = (raw: string) => {
      const digits = String(raw || "").replace(/\D/g, "")
      if (!digits) return raw
      if (digits.startsWith("213")) return `+213 ${digits.slice(3)}`
      return raw
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-transparent pb-12">
      <CenterToast message={pageToast} onClose={() => setPageToast(null)} durationMs={3000} />
      {/* Header / Nav Removed */}
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        
        {/* Images Grid - Compact, à la Airbnb : titre/prix restent au-dessus du pli, le filtre par
            pièce ne prend de la place que dans la modale plein écran (voir plus bas). */}
        <div className="bg-white dark:bg-white/5 p-4 sm:p-5 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
            <div className="flex items-center gap-3 mb-3 px-1">
                <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors shrink-0">
                    <ArrowLeft className="h-5 w-5 text-gray-700 dark:text-white/70 rtl:rotate-180" />
                </button>
                {/* Titre de l'annonce, juste après la flèche de retour (titre saisi par le déposant,
                    à défaut le type de bien), tronqué proprement sur une ligne. */}
                {/* Le titre prend toute la ligne (favori/partage sont sur la photo) et défile s'il est plus long. */}
                <h1 className="flex-1 min-w-0 text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                    <ScrollingTitle text={lcName(announce.title, announce.titleAr, announce.titleEn) || propertyTypeLabel} />
                </h1>
            </div>

            <div className="h-[280px] sm:h-[320px] lg:h-[360px] rounded-2xl overflow-hidden relative bg-gray-50 dark:bg-transparent">
                {/* Favori + partage sur la photo, en haut à droite (à gauche en arabe) */}
                <div className="absolute top-3 end-3 z-10 flex gap-2">
                    <button
                        type="button"
                        onClick={toggleFavorite}
                        aria-pressed={isFavorite}
                        aria-label={isFavorite ? t('favRemove') : t('favAdd')}
                        title={isFavorite ? t('favRemove') : t('favAdd')}
                        className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center text-gray-600 hover:text-[#00BFA6] hover:scale-105 active:scale-95 transition-all"
                    >
                        <Heart className={cn("h-4 w-4 transition-colors", isFavorite && "fill-[#00BFA6] text-[#00BFA6]")} />
                    </button>
                    <button
                        type="button"
                        onClick={shareAnnounce}
                        aria-label={t('shareAction')}
                        title={t('shareAction')}
                        className="h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center text-gray-600 hover:text-[#00BFA6] hover:scale-105 active:scale-95 transition-all"
                    >
                        <Share2 className="h-4 w-4" />
                    </button>
                </div>
                {mediaList.length === 0 && displayImages.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-white/40 font-medium">{t("noImageAvailable")}</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-2 h-full">
                        {/* Média principal (Gauche) — défile automatiquement entre photos et vidéos */}
                        <div
                            className="col-span-1 md:col-span-2 row-span-2 relative cursor-pointer group h-full overflow-hidden rounded-l-2xl bg-black"
                            onClick={openGalleryAtHero}
                        >
                            {mediaList.length > 0 && (
                                mediaList[heroIndex]?.type === 'video' ? (
                                    <video
                                        key={mediaList[heroIndex].url}
                                        src={getImageUrl(mediaList[heroIndex].url) || ''}
                                        autoPlay muted loop playsInline
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <img
                                        key={mediaList[heroIndex]?.url}
                                        src={getImageUrl(mediaList[heroIndex]?.url) || ''}
                                        alt="Main view"
                                        className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                                    />
                                )
                            )}
                            {mediaList[heroIndex]?.type === 'video' && (
                                <span className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full bg-black/60 text-white text-[10px] font-bold">
                                    <Play className="h-3 w-3 fill-white" /> {t("videoLabel")}
                                </span>
                            )}
                            {mediaList.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); stepHero(-1) }}
                                        aria-label={t('photoPrev')}
                                        className="absolute start-3 top-1/2 z-10 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center text-gray-700 hover:text-[#00BFA6] active:scale-95 transition-all"
                                    >
                                        <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); stepHero(1) }}
                                        aria-label={t('photoNext')}
                                        className="absolute end-3 top-1/2 z-10 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 backdrop-blur-sm shadow-md flex items-center justify-center text-gray-700 hover:text-[#00BFA6] active:scale-95 transition-all"
                                    >
                                        <ChevronRight className="h-5 w-5 rtl:rotate-180" />
                                    </button>
                                </>
                            )}
                            {mediaList.length > 1 && (
                                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                    {mediaList.map((_, i) => (
                                        <span key={i} className={`h-1.5 rounded-full transition-all ${i === heroIndex ? 'w-5 bg-white dark:bg-white/5' : 'w-1.5 bg-white/50'}`} />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Middle Column (Stacked - previously top middle) */}
                        <div className="hidden md:flex flex-col gap-2 col-span-1 row-span-2 h-full">
                            <div 
                                className={`flex-1 relative overflow-hidden ${displayImages[1] ? 'cursor-pointer group' : ''}`}
                                onClick={() => { if(displayImages[1]) { setActiveImage(1); setShowGallery(true); } }}
                            >
                                {displayImages[1] ? (
                                    <>
                                        <img 
                                            src={getImageUrl(displayImages[1]?.url) || ''} 
                                            alt="View 2" 
                                            className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                                        />
                                    </>
                                ) : (
                                    <div className="w-full h-full bg-gray-50 dark:bg-transparent flex items-center justify-center border border-gray-100/50 rounded-lg">
                                    </div>
                                )}
                            </div>
                            <div 
                                className={`flex-1 relative overflow-hidden ${displayImages[2] ? 'cursor-pointer group' : ''}`}
                                onClick={() => { if(displayImages[2]) { setActiveImage(2); setShowGallery(true); } }}
                            >
                                {displayImages[2] ? (
                                    <>
                                        <img 
                                            src={getImageUrl(displayImages[2]?.url) || ''} 
                                            alt="View 3" 
                                            className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                                        />
                                    </>
                                ) : (
                                    <div className="w-full h-full bg-gray-50 dark:bg-transparent flex items-center justify-center border border-gray-100/50 rounded-lg">
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column (Stacked) */}
                        <div className="hidden md:flex flex-col gap-2 col-span-1 row-span-2 h-full">
                            <div 
                                className={`flex-1 relative overflow-hidden rounded-tr-2xl ${displayImages[3] ? 'cursor-pointer group' : ''}`}
                                onClick={() => { if(displayImages[3]) { setActiveImage(3); setShowGallery(true); } }}
                            >
                                {displayImages[3] ? (
                                    <>
                                        <img 
                                            src={getImageUrl(displayImages[3]?.url) || ''} 
                                            alt="View 4" 
                                            className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                                        />
                                    </>
                                ) : (
                                    <div className="w-full h-full bg-gray-50 dark:bg-transparent flex items-center justify-center border border-gray-100/50 rounded-lg">
                                    </div>
                                )}
                            </div>
                            <div 
                                className={`flex-1 relative overflow-hidden rounded-br-2xl ${displayImages[4] ? 'cursor-pointer group' : ''}`}
                                onClick={() => { if(displayImages[4]) { setActiveImage(4); setShowGallery(true); } }}
                            >
                                {displayImages[4] ? (
                                    <>
                                        <img 
                                            src={getImageUrl(displayImages[4]?.url) || ''} 
                                            alt="View 5" 
                                            className="w-full h-full object-cover hover:opacity-95 transition-opacity"
                                        />
                                    </>
                                ) : (
                                    <div className="w-full h-full bg-gray-50 dark:bg-transparent flex items-center justify-center border border-gray-100/50 rounded-lg">
                                    </div>
                                )}
                                
                                {/* "Show All" Button Overlay - Always visible on the last block if there are more images */}
                                <div className="absolute inset-0 bg-black/40 hover:bg-black/50 transition-colors flex flex-col items-center justify-center text-white cursor-pointer" onClick={(e) => {
                                             e.stopPropagation();
                                             setShowGallery(true);
                                             setActiveImage(0);
                                         }}>
                                    {displayImages.length > 5 && (
                                        <span className="text-3xl font-bold mb-2">+{displayImages.length - 5}</span>
                                    )}
                                    <Button 
                                        variant="secondary" 
                                        size="sm" 
                                        className="bg-white/90 text-gray-900 font-bold hover:bg-white gap-2 shadow-lg pointer-events-none"
                                    >
                                        <Images className="h-4 w-4" />
                                        {t("seeGallery")}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* Fullscreen Gallery Modal */}
        {showGallery && (
            <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-4 text-white">
                    <span className="text-sm font-medium">{displayImages.length > 0 ? activeImage + 1 : 0} / {displayImages.length}</span>
                    <button onClick={() => setShowGallery(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Filtre par pièce — filtre réellement la photo affichée et le bandeau de vignettes,
                    comme sur Airbnb. "Toutes" reste toujours disponible pour revenir à la liste complète. */}
                {Object.keys(imagesByCategory).length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-3 px-4 hide-scrollbar">
                        <button
                            onClick={() => { setActiveTab('ALL'); setActiveImage(0) }}
                            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition-colors shrink-0 ${activeTab === 'ALL' ? 'border-[#00BFA6] bg-[#00BFA6] text-white' : 'border-white/15 bg-white/10 hover:bg-white/20 text-white'}`}
                        >
                            {t("allPhotosLabel")} ({orderedAllImages.length})
                        </button>
                        {Object.keys(imagesByCategory).map(cat => (
                            <button
                                key={cat}
                                onClick={() => { setActiveTab(cat); setActiveImage(0) }}
                                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition-colors shrink-0 ${activeTab === cat ? 'border-[#00BFA6] bg-[#00BFA6] text-white' : 'border-white/15 bg-white/10 hover:bg-white/20 text-white'}`}
                            >
                                {L(cat)} ({imagesByCategory[cat].length})
                            </button>
                        ))}
                        {videosList.length > 0 && (
                            <button
                                onClick={() => setActiveTab('VIDEO')}
                                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition-colors shrink-0 ${activeTab === 'VIDEO' ? 'border-blue-400 bg-blue-500 text-white' : 'border-blue-400/40 bg-blue-500/80 hover:bg-blue-500 text-white'}`}
                            >
                                {t("videoLabel")} ({videosList.length})
                            </button>
                        )}
                    </div>
                )}

                {/* Main View */}
                <div className="flex-1 flex items-center justify-center relative px-4 md:px-20">
                    {activeTab === 'VIDEO' && videosList.length > 0 ? (
                        <video src={getImageUrl(videosList[0]) || ''} controls className="max-h-[80vh] max-w-full shadow-2xl" />
                    ) : (
                        <img
                            src={getImageUrl(displayImages[activeImage]?.url) || ''}
                            alt="Gallery view"
                            className="max-h-[80vh] max-w-full object-contain shadow-2xl"
                        />
                    )}

                    {/* Navigation Arrows */}
                    <button
                        onClick={(e) => { e.stopPropagation(); setActiveImage(prev => (prev > 0 ? prev - 1 : displayImages.length - 1)) }}
                        className="absolute start-4 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-md transition-all"
                    >
                        <ArrowLeft className="h-6 w-6 rtl:rotate-180" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); setActiveImage(prev => (prev < displayImages.length - 1 ? prev + 1 : 0)) }}
                        className="absolute end-4 p-3 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-md transition-all rotate-180 rtl:rotate-0"
                    >
                        <ArrowLeft className="h-6 w-6" />
                    </button>
                </div>

                {/* Thumbnails Strip — reflète le filtre actif */}
                <div className="h-24 bg-black/50 overflow-x-auto flex items-center gap-2 px-4 snap-x">
                    {displayImages.map((img: any, idx: number) => (
                        <div
                            key={idx}
                            onClick={() => setActiveImage(idx)}
                            className={`flex-shrink-0 h-16 w-24 cursor-pointer rounded-lg overflow-hidden border-2 transition-all snap-center ${activeImage === idx ? 'border-[#00BFA6] opacity-100' : 'border-transparent opacity-50 hover:opacity-80'}`}
                        >
                            <img
                                src={getImageUrl(img.url) || ''}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    ))}
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8 items-start mb-4 sm:mb-8">
          
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Header Information */}
            <div className="bg-white dark:bg-white/5 p-4 sm:p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10">
              {/* Mobile (retour client du 26/12/2026) : deux lignes alignées — type et état | transaction,
                  puis lieu | prix. Les deux blocs passent en `contents` pour partager la même grille ;
                  dès sm, disposition d'origine (infos à gauche, prix à droite). */}
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 sm:mb-2 sm:flex sm:justify-between sm:items-start sm:gap-4">
                <div className="contents sm:flex sm:flex-col sm:gap-2 sm:min-w-0 sm:flex-1">
                  <div className="order-1 flex flex-wrap items-center gap-x-2 gap-y-1 sm:gap-3 min-w-0">
                      {/* Type de bien puis étiquettes d'état sur la même ligne */}
                      <span className="text-[13px] sm:text-sm font-bold text-[#00BFA6] uppercase sm:tracking-wide">{propertyTypeLabel}</span>
                      {isHangarRental && hangar?.globalState && (
                          <span className="px-2 py-0.5 sm:px-3 sm:py-1 bg-[#00BFA6]/10 text-[#00BFA6] text-[11px] sm:text-xs font-bold rounded-full border border-[#00BFA6]/20">
                              {L(hangar.globalState)}
                          </span>
                      )}
                      {isFactoryRental && industrialFactory?.globalState && (
                          <span className="px-2 py-0.5 sm:px-3 sm:py-1 bg-[#00BFA6]/10 text-[#00BFA6] text-[11px] sm:text-xs font-bold rounded-full border border-[#00BFA6]/20">
                              {L(industrialFactory.globalState)}
                          </span>
                      )}
                      {isColdRoomRental && coldRoom?.etatGlobal && (
                          <span className="px-2 py-0.5 sm:px-3 sm:py-1 bg-[#00BFA6]/10 text-[#00BFA6] text-[11px] sm:text-xs font-bold rounded-full border border-[#00BFA6]/20">
                              {L(coldRoom.etatGlobal)}
                          </span>
                      )}
                      {property.state && (
                          <span className="px-2 py-0.5 sm:px-3 sm:py-1 bg-[#00BFA6]/10 text-[#00BFA6] text-[11px] sm:text-xs font-bold rounded-full border border-[#00BFA6]/20">
                              {L(property.state)}
                          </span>
                      )}
                  </div>
                  <div className="order-3 flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0 text-gray-500 dark:text-white/50 text-sm sm:text-lg">
                    <span className="flex items-center min-w-0">
                      <MapPin className="h-4 w-4 me-1.5 sm:h-5 sm:w-5 sm:me-2 shrink-0 text-[#00BFA6]" />
                      {place.town(property.address?.town) || property.address?.street}, {place.city(property.address?.town?.city)}
                    </span>
                    {property.mapsLink && (
                      <a href={property.mapsLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-700 font-medium whitespace-nowrap">
                        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current shrink-0"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                        {t("viewOnMaps")}
                      </a>
                    )}
                  </div>
                  {property.availableDate && (() => {
                    try {
                      const d = new Date(property.availableDate)
                      if (!isNaN(d.getTime()) && d > new Date()) {
                        return (
                          <div className="order-5 col-span-2 flex items-center gap-2 sm:mt-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold rounded-full">
                              🕐 {t("availableFrom", { date: d.toLocaleDateString('fr-FR') })}
                            </span>
                          </div>
                        )
                      }
                    } catch {}
                    return null
                  })()}
                </div>
                <div className="contents sm:block sm:text-end sm:shrink-0">
                  <div className="order-4 text-end whitespace-nowrap text-xl sm:text-3xl font-bold text-[#00BFA6]">
                      {isSpecialRental
                          ? (announce.price !== undefined && announce.price !== null && Number(announce.price) > 0
                              ? `${Number(announce.price).toLocaleString()} DZD`
                              : t("priceAfterVisit"))
                          : (announce.price !== undefined && announce.price !== null
                              ? `${announce.price.toLocaleString()} DZD`
                              : t("priceNotSpecified"))}
                  </div>
                  <div className="order-2 text-xs sm:text-sm text-gray-500 dark:text-white/50 font-semibold sm:mt-1 tracking-wide flex items-center justify-end gap-2 whitespace-nowrap">
                      <span className="uppercase">{isRental ? t("rentalLabel") : isSale ? t("saleLabel") : announce.type}</span>
                      {(!isSpecialRental || (announce.price !== undefined && announce.price !== null && Number(announce.price) > 0)) && announce.priceType && (
                          <>
                              <span className="text-gray-300 dark:text-white/30">|</span>
                              <span className="text-gray-600 dark:text-white/60">{announce.priceType === 'FIXED' ? t("priceFixed") : announce.priceType === 'NEGOTIABLE' ? t("priceNegotiable") : t("priceOffered")}</span>
                          </>
                      )}
                  </div>
                </div>
              </div>

              {/* Mobile (retour client du 08/11/2026) : grille — 3 colonnes depuis le
                  26/12/2026 pour réduire les lignes —, chaque caractéristique alignée à
                  gauche dans sa colonne ; les blocs propres à chaque type passent en `contents` pour que leurs
                  éléments deviennent des cases de cette grille, séparateurs masqués. Dès sm : rangée d'origine. */}
              <div className="grid grid-cols-3 gap-x-2 gap-y-3 sm:flex sm:flex-wrap sm:justify-between sm:items-center sm:gap-6 py-3.5 sm:py-5 border-t border-b border-gray-100 dark:border-white/10 mt-3.5 sm:mt-5">
                {isFactoryRental ? (
                  <div className="contents sm:flex sm:w-full sm:items-center sm:justify-between sm:gap-3">
                    {/* Secteur d'activité */}
                    {industrialFactory?.sector?.[0] && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0">
                        <Factory className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight">
                            <FitText>{industrialFactory.sector[0] === "AUTRE_ACTIVITE"
                              ? (industrialFactory.sectorOther || "Autre activité")
                              : (L(industrialFactory.sector[0]))}</FitText>
                          </div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f001')}</div>
                        </div>
                      </div>
                    )}
                    <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />
                    {/* Surface Terrain */}
                    {industrialFactory?.surfaces?.landArea != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Ruler className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{industrialFactory.surfaces.landArea} m²</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f002')}</div>
                        </div>
                      </div>
                    )}
                    <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />
                    {/* Surface Bâtie */}
                    {industrialFactory?.surfaces?.builtArea != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Warehouse className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{industrialFactory.surfaces.builtArea} m²</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f003')}</div>
                        </div>
                      </div>
                    )}
                    <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />
                    {/* Surface Libre */}
                    {industrialFactory?.surfaces?.freeArea != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Square className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{industrialFactory.surfaces.freeArea} m²</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f004')}</div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : isColdRoomRental ? (
                  <div className="contents sm:flex sm:w-full sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-3 sm:gap-y-4">
                    {/* Ordre : structure, capacité, longueur, largeur, hauteur. Un champ non renseigné disparaît
                        avec son séparateur (pas de trou) ; les séparateurs n'apparaissent qu'ENTRE deux blocs. */}
                    {[
                      { show: !!coldRoom?.structureType, Icon: Layers, value: (L(coldRoom?.structureType) || '').replace(/\s*\([^)]*\)/g, '').trim(), label: t('f005') },
                      { show: coldRoom?.dimensions?.capacity != null, Icon: Archive, value: `${coldRoom?.dimensions?.capacity} m³`, label: t('adCapacityM3') },
                      { show: coldRoom?.dimensions?.length != null, Icon: Square, value: `${coldRoom?.dimensions?.length} ml`, label: t('f006') },
                      { show: coldRoom?.dimensions?.width != null, Icon: Square, value: `${coldRoom?.dimensions?.width} ml`, label: t('f007') },
                      { show: coldRoom?.dimensions?.height != null, Icon: Layers, value: `${coldRoom?.dimensions?.height} ml`, label: t('f008') },
                    ].filter((it) => it.show).map((it, i) => (
                      <Fragment key={it.label}>
                        {i > 0 && <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />}
                        <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                          <it.Icon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{it.value}</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{it.label}</div>
                          </div>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                ) : isHangarRental ? (
                  <div className="contents sm:flex sm:w-full sm:items-center sm:justify-between sm:gap-3">
                    {hangar?.surfaces?.terrain != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Ruler className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{hangar.surfaces.terrain} m²</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f002')}</div>
                        </div>
                      </div>
                    )}
                    <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />
                    {hangar?.surfaces?.covered != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Ruler className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{hangar.surfaces.covered} m²</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f009')}</div>
                        </div>
                      </div>
                    )}
                    <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />
                    {hangar?.dimensions?.length != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Square className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{hangar.dimensions.length} ml</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f006')}</div>
                        </div>
                      </div>
                    )}
                    <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />
                    {hangar?.dimensions?.width != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Square className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{hangar.dimensions.width} ml</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f007')}</div>
                        </div>
                      </div>
                    )}
                    <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />
                    {hangar?.dimensions?.height != null && (
                      <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                        <Layers className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                          <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{hangar.dimensions.height} ml</FitText></div>
                          <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{t('f010')}</div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : isHotelRental ? (
                  <div className="contents sm:flex sm:w-full sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-4">
                    {/* Classement, cible clientèle, puis totaux chambres/capacité — champs vides
                        supprimés avec leur séparateur (même pattern que la chambre froide / le terrain). */}
                    {[
                      { show: !!hotel?.classement, Icon: Star, value: `${hotel?.classement} ★`, label: t('htlClassement') },
                      { show: !!hotel?.cibleClientele, Icon: Users, value: htlLabel('HTL_CIBLE_CLIENTELE', hotel?.cibleClientele), label: t('htlCible') },
                      { show: (hotel?.rooms || []).length > 0, Icon: BedDouble, value: `${(hotel?.rooms || []).reduce((s: number, r: any) => s + (r.roomCount || 0), 0)}`, label: t('htlTotalRooms') },
                      { show: (hotel?.rooms || []).some((r: any) => r.capacity), Icon: Users, value: `${(hotel?.rooms || []).reduce((s: number, r: any) => s + (r.capacity || 0) * (r.roomCount || 1), 0)}`, label: t('htlTotalCapacity') },
                    ].filter((it) => it.show).map((it, i) => (
                      <Fragment key={it.label}>
                        {i > 0 && <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />}
                        <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                          <it.Icon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{it.value}</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{it.label}</div>
                          </div>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                ) : (isTerrainRental || isTerrainTouristiqueProperty || isTerrainAgricoleProperty) ? (
                  <div className="contents sm:flex sm:w-full sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-4">
                    {/* Ordre : topographie, façades, viabilisation, puis surface / longueur / largeur. Un champ
                        non renseigné disparaît avec son séparateur ; le tout tient sur une ligne quand la largeur
                        le permet (flex-wrap en secours pour ne jamais déborder). */}
                    {[
                      { show: !!terrain?.topographie, Icon: Layers, value: terrain?.topographie ? L(terrain.topographie) : '', label: t('f011') },
                      { show: property.facadesCount != null, Icon: Square, value: `${property.facadesCount} face${Number(property.facadesCount) > 1 ? "s" : ""}`, label: t('f012') },
                      { show: true, Icon: Key, value: terrain?.viabilise ? "Viabilisé" : "Non viabilisé", label: t('f013') },
                      { show: property.landArea != null, Icon: Ruler, value: `${property.landArea} m²`, label: t('f002') },
                      { show: terrain?.facadeLength != null, Icon: Ruler, value: `${terrain?.facadeLength} ml`, label: t('f006') },
                      { show: terrain?.depth != null, Icon: Ruler, value: `${terrain?.depth} m`, label: t('f007') },
                    ].filter((it) => it.show).map((it, i) => (
                      <Fragment key={it.label}>
                        {i > 0 && <div className="hidden sm:block h-8 w-px bg-gray-200 dark:bg-white/10 shrink-0" />}
                        <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700 dark:text-white/70 min-w-0 sm:shrink-0">
                          <it.Icon className="h-5 w-5 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-base leading-tight"><FitText>{it.value}</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-xs text-gray-500 dark:text-white/50">{it.label}</div>
                          </div>
                        </div>
                      </Fragment>
                    ))}
                  </div>
                ) : isSaleBuildingDemolition ? (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Ruler className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            {property.landArea !== undefined && property.landArea !== null && Number(property.landArea) > 0 ? (
                                <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{property.landArea} m²</FitText></div>
                            ) : (
                                <div className="font-bold text-sm sm:text-xl leading-tight text-gray-400 dark:text-white/40"><FitText>{t('f014')}</FitText></div>
                            )}
                            <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f015')}</div>
                        </div>
                    </div>
                ) : (
                <>
                {normalizedPropertyType !== "IMMEUBLE_RESIDENTIEL" && property.typology && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Building2 className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{property.typology}</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f016')}</div>
                        </div>
                    </div>
                )}

                {normalizedPropertyType === "VILLA" && property.landArea !== undefined && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Ruler className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{property.landArea} m²</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f015')}</div>
                        </div>
                    </div>
                )}

                {normalizedPropertyType === "VILLA" && property.builtArea !== undefined && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Ruler className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{property.builtArea} m²</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f017')}</div>
                        </div>
                    </div>
                )}

                {/* Surface — shown before étage for appartement types */}
                {normalizedPropertyType !== "VILLA" && normalizedPropertyType !== "IMMEUBLE_RESIDENTIEL" && displayArea !== undefined && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Ruler className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{displayArea} m²</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f018')}</div>
                        </div>
                    </div>
                )}

                {property.nbFloors !== undefined && normalizedPropertyType !== "IMMEUBLE_RESIDENTIEL" && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Layers className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            {isVillaLevel ? (
                                <>
                                    {/* Niveau de villa : le déposant choisit "Rez-de-chaussée" ou "Étage supérieur"
                                        (deposit : floorCount 0/1) — affiché tel quel, pas en "RDC"/"1er". */}
                                    <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{Number(property.nbFloors) === 0 ? t('adLevelGround') : t('adLevelUpper')}</FitText></div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('adLevelLabel')}</div>
                                </>
                            ) : (
                                <>
                                    <div className="font-bold text-sm sm:text-xl leading-tight">
                                        <FitText>{normalizedPropertyType === "VILLA" ? property.nbFloors : formatUnitFloor(property.nbFloors)}</FitText>
                                    </div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{normalizedPropertyType === "VILLA" ? formatFloorsLabel(property.nbFloors) : "Étage"}</div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {normalizedPropertyType === "VILLA" && property.facadesCount !== undefined && property.facadesCount !== null && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Building2 className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{property.facadesCount}</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f012')}</div>
                        </div>
                    </div>
                )}

                {normalizedPropertyType !== "VILLA" && normalizedPropertyType !== "IMMEUBLE_RESIDENTIEL" && hasElevator && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Layers className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="min-w-0">
                            <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{t('f019')}</FitText></div>
                            <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f020')}</div>
                        </div>
                    </div>
                )}

                {normalizedPropertyType === "IMMEUBLE_RESIDENTIEL" && (
                    <>
                        {buildingTypology?.mode && (
                            <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                                <Building2 className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                                <div className="min-w-0">
                                    <div className="font-bold text-sm sm:text-xl leading-tight">
                                        <FitText>{buildingTypology.mode === "SIMILAIRES" ? t('adTypoSimilar') : buildingTypology.mode === "DIFFERENTES" ? t('adTypoDifferent') : buildingTypology.mode}</FitText>
                                    </div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f016')}</div>
                                </div>
                            </div>
                        )}
                        {buildingTypology?.totalApartments !== undefined && (
                            <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                                <Building2 className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                                <div className="min-w-0">
                                    <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{buildingTypology.totalApartments}</FitText></div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f021')}</div>
                                </div>
                            </div>
                        )}
                        {property.nbFloors !== undefined && (
                            <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                                <Layers className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                                <div className="min-w-0">
                                    <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{property.nbFloors}</FitText></div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{formatFloorsLabel(property.nbFloors)}</div>
                                </div>
                            </div>
                        )}
                        {hasElevator && (
                            <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                                <Layers className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                                <div className="min-w-0">
                                    <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{t('f019')}</FitText></div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f020')}</div>
                                </div>
                            </div>
                        )}
                        {buildingTypology?.mode === "SIMILAIRES" && property.area !== undefined && property.area !== null && Number(property.area) > 0 ? (
                            <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                                <Ruler className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                                <div className="min-w-0">
                                    <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{property.area} m²</FitText></div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f022')}</div>
                                </div>
                            </div>
                        ) : buildingTypology?.mode === "DIFFERENTES" ? (
                            <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                                <Ruler className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                                <div className="min-w-0">
                                    <div className="font-bold text-sm sm:text-xl leading-tight"><FitText>{t('f023')}</FitText></div>
                                    <div className="text-[11px] leading-tight sm:text-sm text-gray-500 dark:text-white/50">{t('f024')}</div>
                                </div>
                            </div>
                        ) : null}
                    </>
                )}

                {(property.parkingCount > 0 || property.outdoorParking > 0) && (
                    <div className="flex items-center gap-1.5 sm:gap-4 text-gray-700 dark:text-white/70 min-w-0 sm:min-w-max">
                        <Car className="h-5 w-5 sm:h-8 sm:w-8 text-gray-400 dark:text-white/40 stroke-1 shrink-0" />
                        <div className="flex min-w-0 flex-col gap-1 sm:gap-1.5">
                            <div className="font-bold text-sm sm:text-base text-gray-900 dark:text-white leading-none">{t('f025')}</div>
                            <div className="flex flex-col gap-1">
                                {property.parkingCount > 0 && (
                                    <span className="px-1 sm:px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-[9px] sm:text-[10px] font-bold rounded uppercase w-fit whitespace-nowrap">
                                        INTÉRIEUR: {property.parkingCount}
                                    </span>
                                )}
                                {property.outdoorParking > 0 && (
                                    <span className="px-1 sm:px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-[9px] sm:text-[10px] font-bold rounded uppercase w-fit whitespace-nowrap">
                                        EXTÉRIEUR: {property.outdoorParking}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                </>
                )}
              </div>

              {/* Contacts Row */}
              <div className="mt-3.5 sm:mt-5 flex flex-wrap gap-2 sm:gap-4 text-gray-600 dark:text-white/60">
                  {(() => {
                      let contactsList = [];
                      try {
                          if (property.contacts) {
                              if (typeof property.contacts === 'string') {
                                  // Attempt to fix common JSON string issues before parsing
                                  let jsonStr = property.contacts.trim();
                                  
                                  // If it looks like it might be truncated or invalid, try to parse what we can
                                  try {
                                      contactsList = JSON.parse(jsonStr);
                                  } catch (e) {
                                      console.warn("Initial JSON parse failed, attempting to fix string:", jsonStr);
                                      // If it starts with [ but doesn't end with ], append ]
                                      if (jsonStr.startsWith('[') && !jsonStr.endsWith(']')) {
                                          try {
                                              // Find the last complete object
                                              const lastValidBrace = jsonStr.lastIndexOf('}');
                                              if (lastValidBrace > 0) {
                                                  jsonStr = jsonStr.substring(0, lastValidBrace + 1) + ']';
                                                  contactsList = JSON.parse(jsonStr);
                                              }
                                          } catch (innerE) {
                                              console.error("Failed to recover JSON string", innerE);
                                          }
                                      }
                                  }
                              } else if (Array.isArray(property.contacts)) {
                                  contactsList = property.contacts;
                              }
                          }
                      } catch (e) {
                          console.error("Failed to parse contacts", e);
                      }

                      // Ensure contactsList is an array
                      if (!Array.isArray(contactsList)) {
                          contactsList = [];
                      }

                      // If no contacts list but user has phone, use that
                      if (contactsList.length === 0 && announce.user?.phone) {
                          contactsList.push({ 
                              phone: announce.user.phone, 
                              email: announce.user.email,
                              hasWhatsapp: false, 
                              hasViber: false, 
                              hasTelegram: false 
                          });
                      }

                      // Ensure email is present in contacts if it's missing but user has it
                      contactsList = contactsList.map((c: any) => ({
                          ...c,
                          email: c.email || announce.user?.email
                      }));

                      return contactsList.map((contact: any, index: number) => {
                          const hasMenu = !!(contact.hasWhatsapp || contact.hasViber || contact.hasTelegram || contact.email)
                          const isOpen = openContactMenu === index
                          const phoneClass = "flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base bg-gray-50 dark:bg-transparent hover:bg-gray-100 dark:hover:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl cursor-pointer transition-colors font-bold text-gray-900 dark:text-white"
                          return (
                          <div key={index} className="relative" data-contact-menu>
                              {/* Numéro : ouvre le menu des canaux au clic (appel direct s'il n'y a aucun autre canal) */}
                              {hasMenu ? (
                                  <button
                                      type="button"
                                      onClick={() => setOpenContactMenu(isOpen ? null : index)}
                                      aria-expanded={isOpen}
                                      aria-haspopup="menu"
                                      className={cn(phoneClass, isOpen && "border-[#00BFA6] bg-[#00BFA6]/5")}
                                  >
                                      <Phone className="h-4 w-4 text-[#00BFA6]" />
                                      {formatDisplayPhone(contact.phone)}
                                      <ChevronDown className={cn("h-4 w-4 text-gray-400 transition-transform duration-200", isOpen && "rotate-180")} />
                                  </button>
                              ) : (
                                  <a href={`tel:+${toIntlDigits(contact.phone)}`} onClick={() => trackContact('CALL')} className={phoneClass}>
                                      <Phone className="h-4 w-4 text-[#00BFA6]" />
                                      {formatDisplayPhone(contact.phone)}
                                  </a>
                              )}

                              {/* Canaux : le panneau glisse/grossit légèrement, puis les icônes apparaissent l'une après l'autre */}
                              {hasMenu && (
                                  <div
                                      role="menu"
                                      onClick={() => setOpenContactMenu(null)}
                                      className={cn(
                                          "absolute top-full start-0 mt-2 p-2 bg-white dark:bg-[#03303c] rounded-xl shadow-xl border border-gray-100 dark:border-white/10 flex gap-1 z-20 w-max origin-top-left rtl:origin-top-right transition-all duration-200 ease-out motion-reduce:transition-none",
                                          isOpen ? "opacity-100 visible translate-y-0 scale-100" : "opacity-0 invisible -translate-y-1 scale-95 pointer-events-none",
                                          "[&>a]:transition-all [&>a]:duration-300 [&>a]:ease-out motion-reduce:[&>a]:transition-none",
                                          isOpen ? "[&>a]:opacity-100 [&>a]:translate-y-0" : "[&>a]:opacity-0 [&>a]:translate-y-1.5",
                                          "[&>a:nth-child(2)]:delay-[50ms] [&>a:nth-child(3)]:delay-[100ms] [&>a:nth-child(4)]:delay-[150ms] [&>a:nth-child(5)]:delay-[200ms]"
                                      )}
                                  >
                                      <a href={`tel:+${toIntlDigits(contact.phone)}`} onClick={() => trackContact('CALL')} className="p-2 hover:bg-gray-50 dark:hover:bg-white/10 rounded-lg text-gray-600 dark:text-white/60 transition-colors" title={t("callTitle")}>
                                          <Phone className="h-5 w-5" />
                                      </a>
                                      {contact.email && (
                                          <a href={`mailto:${contact.email}`} onClick={() => trackContact('EMAIL')} className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors" title={t("emailTitle")}>
                                              <Mail className="h-5 w-5" />
                                          </a>
                                      )}
                                      {contact.hasWhatsapp && (
                                          <a href={`https://wa.me/${toIntlDigits(contact.phone)}`} onClick={() => trackContact('WHATSAPP')} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-[#25D366]/10 text-[#25D366] rounded-lg transition-colors" title={t('f172')}>
                                              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                                          </a>
                                      )}
                                      {contact.hasViber && (
                                          <a href={`viber://add?number=+${toIntlDigits(contact.phone)}`} onClick={() => trackContact('VIBER')} className="p-2 hover:bg-[#7360f2]/10 text-[#7360f2] rounded-lg transition-colors" title={t('f173')}>
                                              <svg viewBox="0 0 512 512" className="h-5 w-5 fill-current"><path d="M437.1 146.4c-6.1-24.5-22.3-43.9-46.7-48.4-38.3-6.9-106.8-6.9-134.4-6.9-27.6 0-96.1 0-134.4 6.9-24.4 4.5-40.6 23.9-46.7 48.4-5.3 21.6-5.3 64.1-5.3 109.6s0 88 5.3 109.6c6.1 24.5 22.3 43.9 46.7 48.4 38.3 6.9 106.8 6.9 134.4 6.9 27.6 0 96.1 0 134.4-6.9 24.4-4.5 40.6-23.9 46.7-48.4 5.3-21.6 5.3-64.1 5.3-109.6s0-88-5.3-109.6zm-175 145.4v13.5c0 23.8-19.3 43.1-43.1 43.1h-43.1c-23.8 0-43.1-19.3-43.1-43.1v-43.1c0-23.8 19.3-43.1 43.1-43.1h13.5v-67h-13.5c-23.8 0-43.1-19.3-43.1-43.1V66c0-23.8 19.3-43.1 43.1-43.1h43.1c23.8 0 43.1 19.3 43.1 43.1v43.1c0 23.8-19.3 43.1-43.1 43.1h-13.5v67zm120.3 43.1c0 23.8-19.3 43.1-43.1 43.1h-43.1c-23.8 0-43.1-19.3-43.1-43.1v-43.1c0-23.8 19.3-43.1 43.1-43.1h13.5v-67h-13.5c-23.8 0-43.1-19.3-43.1-43.1V66c0-23.8 19.3-43.1 43.1-43.1h43.1c23.8 0 43.1 19.3 43.1 43.1v43.1c0 23.8-19.3 43.1-43.1 43.1h-13.5v67h13.5c23.8 0 43.1 19.3 43.1 43.1v43.1z"/></svg>
                                          </a>
                                      )}
                                      {contact.hasTelegram && (
                                          <a href={`https://t.me/+${toIntlDigits(contact.phone)}`} onClick={() => trackContact('TELEGRAM')} className="p-2 hover:bg-[#0088cc]/10 text-[#0088cc] rounded-lg transition-colors" title={t('f174')}>
                                              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12zm5.894-17.502L15.34 20.35c-.208.92-.746 1.144-1.503.682l-4.16-3.07-2.006 1.93c-.22.22-.405.405-.83.405l.3-4.225 7.684-6.94c.334-.3-.074-.466-.518-.214L4.8 15.38.704 14.1c-.89-.28-.908-.89.186-1.316l15.68-6.04c.725-.268 1.356.168 1.324 1.15z"/></svg>
                                          </a>
                                      )}
                                  </div>
                              )}
                          </div>
                          )
                      });
                  })()}
            </div>
        </div>

          </div>

          {/* Sidebar — carte unifiée annonceur + contact */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-white/5 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 lg:overflow-hidden lg:sticky lg:top-[100px] z-10">

              {/* En-tête annonceur */}
              {announce.user?.userType === 'SOCIETE' ? (
                <div className="bg-gradient-to-r from-[#00BFA6] to-[#0077b6] rounded-t-3xl lg:rounded-none px-4 py-3 lg:p-5 flex items-center gap-3">
                  <div className="h-12 w-12 lg:h-16 lg:w-16 rounded-full overflow-hidden border-3 border-white shadow shrink-0 bg-white dark:bg-white/5" style={{ borderWidth: 3 }}>
                    {announce.user?.agencyLogoUrl ? (
                      <img src={getImageUrl(announce.user.agencyLogoUrl) || ''} alt="Logo" className="w-full h-full object-contain p-1.5" />
                    ) : (
                      <div className="w-full h-full bg-white/20 flex items-center justify-center"><Store className="h-8 w-8 text-white" /></div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <ScrollingTitle className="text-white font-black text-base leading-tight" text={lcName(announce.user?.companyName, announce.user?.companyNameAr, announce.user?.companyNameEn)} />
                    <div className="text-white/70 text-xs mt-0.5 truncate">{announce.user?.activity || t("realEstateProfessional")}</div>
                    <div className="flex items-center gap-1.5 mt-0.5 lg:mt-1.5">
                      <span className="h-1.5 w-1.5 bg-green-400 rounded-full"></span>
                      <span className="text-white/60 text-xs">{t("activeListingsCount", { count: boutiqueAnnounces.length + 1 })}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-4 py-3 lg:p-5 flex items-center gap-3 lg:gap-4 border-b border-gray-100 dark:border-white/10">
                  <div className="h-11 w-11 lg:h-14 lg:w-14 bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden shrink-0">
                    {announce.user?.imageUrl ? (
                      <img src={getImageUrl(announce.user.imageUrl) || ''} alt="Annonceur" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-white/40"><User className="h-7 w-7" /></div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{t("individualAdvertiser")}</h3>
                    <p className="text-sm text-gray-500 dark:text-white/50">{t("individualLabel")}</p>
                  </div>
                </div>
              )}

              {/* Mobile et tablette (retour client du 26/12/2026) : message, email, boutique et signalement
                  sur UNE ligne, pour un annonceur particulier comme professionnel. Dès lg : boutons
                  pleine largeur de la colonne latérale, plus bas. */}
              <div className="relative flex gap-2 p-3 lg:hidden">
                <button
                  type="button"
                  onClick={contactAdvertiser}
                  aria-disabled={isOwnAnnounce}
                  aria-label={t("sendMessage")}
                  className={cn(advertiserActionClass, "bg-[#00BFA6] text-white border-[#00BFA6]", isOwnAnnounce && "opacity-50 cursor-not-allowed")}
                >
                  <MessageSquare className="h-4.5 w-4.5" /> {t("shortMessage")}
                </button>
                {announce.user?.email && (
                  <a href={`mailto:${announce.user.email}`} aria-label={t("sendEmail")} className={cn(advertiserActionClass, "border-gray-200 dark:border-white/10 text-gray-800 dark:text-white")}>
                    <Mail className="h-4.5 w-4.5 text-red-500" /> {t("shortEmail")}
                  </a>
                )}
                {announce.user?.userType === 'SOCIETE' && (
                  <a href={`/boutique/${announce.user?.id}`} aria-label={t("viewFullShop")} className={cn(advertiserActionClass, "border-[#00BFA6]/20 bg-[#00BFA6]/8 text-[#00908A] dark:text-[#00BFA6]")}>
                    <Store className="h-4.5 w-4.5" /> {t("shortShop")}
                  </a>
                )}
                <button type="button" onClick={() => setIsReportModalOpen(true)} aria-label={t("reportProblem")} className={cn(advertiserActionClass, "border-red-100 dark:border-red-400/20 text-red-500")}>
                  <CircleAlert className="h-4.5 w-4.5" /> {t("shortReport")}
                </button>
                {ownHintOpen && (
                  <div
                    role="status"
                    onClick={() => setOwnHintOpen(false)}
                    className="absolute inset-x-3 top-full z-30 -mt-1 cursor-pointer rounded-xl bg-gray-900 px-4 py-3 text-center text-xs font-medium leading-snug text-white shadow-xl animate-in fade-in zoom-in-95 duration-150 dark:bg-white dark:text-gray-900"
                  >
                    {t("ownAnnounceHint")}
                  </div>
                )}
              </div>

              {/* Boutons contact (lg) — désactivé si on regarde sa propre annonce */}
              <div className="hidden lg:block p-5 space-y-3">
                {/* Toujours visible ; sur sa propre annonce il reste affiché mais désactivé (on ne s'écrit
                    pas à soi-même) — avant, il disparaissait entièrement, ce qui ressemblait à un bug. */}
                <div className="relative">
                  <Button
                    onClick={contactAdvertiser}
                    aria-disabled={isOwnAnnounce}
                    className={cn(
                      "w-full py-5 text-base bg-[#00BFA6] hover:bg-[#00908A] text-white rounded-xl shadow-lg shadow-[#00BFA6]/20 flex items-center justify-center gap-2 font-bold",
                      isOwnAnnounce && "opacity-50 shadow-none cursor-not-allowed hover:bg-[#00BFA6]"
                    )}
                  >
                    <Mail className="h-4 w-4" /> {t("sendMessage")}
                  </Button>
                  {ownHintOpen && (
                    <div
                      role="status"
                      onClick={() => setOwnHintOpen(false)}
                      className="absolute left-1/2 top-full z-30 mt-2 w-[min(18rem,90%)] -translate-x-1/2 cursor-pointer rounded-xl bg-gray-900 px-4 py-3 text-center text-xs font-medium leading-snug text-white shadow-xl animate-in fade-in zoom-in-95 duration-150 dark:bg-white dark:text-gray-900"
                    >
                      <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 bg-gray-900 dark:bg-white" />
                      {t("ownAnnounceHint")}
                    </div>
                  )}
                </div>
                {announce.user?.email && (
                  <a
                    href={`mailto:${announce.user.email}`}
                    className="flex items-center justify-center gap-2 w-full py-3.5 text-sm bg-white dark:bg-white/5 hover:bg-gray-50 text-gray-900 dark:text-white rounded-xl border-2 border-gray-200 dark:border-white/10 font-bold transition-colors"
                  >
                    <Mail className="h-4 w-4 text-red-500" /> {t("sendEmail")}
                  </a>
                )}
              </div>


              {/* Voir la boutique */}
              {announce.user?.userType === 'SOCIETE' && (
                <div className="hidden lg:block border-t border-gray-100 dark:border-white/10 p-3">
                  <a
                    href={`/boutique/${announce.user?.id}`}
                    className="flex items-center justify-center gap-2 w-full py-2.5 bg-[#00BFA6]/8 hover:bg-[#00BFA6]/15 text-[#00BFA6] rounded-xl text-sm font-bold transition-colors"
                    style={{ backgroundColor: 'rgb(0 191 166 / 0.08)' }}
                  >
                    <Store className="h-3.5 w-3.5" /> {t("viewFullShop")}
                  </a>
                </div>
              )}

              {/* Signaler */}
              <div className="hidden lg:block border-t border-gray-50 dark:border-white/5 px-5 py-3">
                <button
                  onClick={() => setIsReportModalOpen(true)}
                  className="w-full text-xs font-semibold text-red-500 hover:text-red-600 flex items-center justify-center gap-1.5 transition-colors py-1"
                >
                  <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current shrink-0"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                  {t("reportProblem")}
                </button>
              </div>
            </div>
          </div>
        </div>

      {/* Details & Amenities Full Width */}
      {/* Mobile (retour client du 26/12/2026), toutes catégories : `fiche-row` met l'intitulé et sa valeur
          sur la même ligne (globals.css), marges et titres resserrés. Dès md : disposition d'origine. */}
      <div className="w-full mb-4 sm:mb-8">

          {/* ===== SECTION USINE ===== */}
          {isFactoryRental && (
            <>
              {/* 4 colonnes Informations Générales */}
              {industrialFactory && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f026')}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-6">

                    {/* Colonne 1: État & Type de location */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <Key className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f027')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {industrialFactory.rentalType && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f028')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{L(industrialFactory.rentalType)}</span>
                          </div>
                        )}
                        {industrialFactory.globalState && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f029')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{L(industrialFactory.globalState)}</span>
                          </div>
                        )}
                        {industrialFactory.configuration && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f030')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {L(industrialFactory.configuration)}
                              {industrialFactory.configuration === "ETAGES" && industrialFactory.floorsCount ? ` — ${industrialFactory.floorsCount} étage(s)` : ""}
                            </span>
                          </div>
                        )}
                        {industrialFactory.rentalType === "EQUIPEE" && industrialFactory.serviceYear && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f031')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{industrialFactory.serviceYear}</span>
                          </div>
                        )}
                        {industrialFactory.productDetail && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f032')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{industrialFactory.productDetail}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Colonne 2: Emplacement & Logistique */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f033')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {industrialFactory.logistics?.situation?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f034')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.logistics.situation.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-[#00BFA6]/10 text-[#00BFA6] text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {industrialFactory.logistics?.accessTransport?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f035')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.logistics.accessTransport.map((a: string) => (
                                <span key={a} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(a)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {industrialFactory.logistics?.highwayDistanceKm != null && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f036')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{industrialFactory.logistics.highwayDistanceKm} km</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Colonne 3: Annexes & Commodités */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <Layers className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f037')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {industrialFactory.annexes?.offices != null && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f038')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {industrialFactory.annexes.offices ? `${t('f019')}${industrialFactory.annexes.officesArea ? ` — ${industrialFactory.annexes.officesArea} m²` : ""}` : t('adNo')}
                            </span>
                          </div>
                        )}
                        {industrialFactory.annexes?.socialLocales?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f039')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.annexes.socialLocales.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {industrialFactory.annexes?.hebergement?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f040')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.annexes.hebergement.map((h: string) => (
                                <span key={h} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(h)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {industrialFactory.annexes?.security?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f041')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.annexes.security.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Colonne 4: Énergie & Fluides + Sécurité incendie */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f042')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {(industrialFactory.energy?.transformerKva != null || industrialFactory.energy?.forceMotrice380) && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f043')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.energy.transformerKva != null && (
                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">Transfo {industrialFactory.energy.transformerKva} KVA</span>
                              )}
                              {industrialFactory.energy.forceMotrice380 && (
                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f044')}</span>
                              )}
                            </div>
                          </div>
                        )}
                        {splitEnumValues(industrialFactory.energy?.gas, ["INDUSTRIEL", "VILLE", "AUCUN"]).filter((g) => g !== "AUCUN").length > 0 && (
                            <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                              <span className="text-gray-500 dark:text-white/50 text-xs">{t('f045')}</span>
                              <div className="flex flex-wrap gap-1.5">
                                {splitEnumValues(industrialFactory.energy?.gas, ["INDUSTRIEL", "VILLE", "AUCUN"]).filter((g) => g !== "AUCUN").map((g: string) => (
                                  <span key={g} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(g)}</span>
                                ))}
                              </div>
                            </div>
                        )}
                        {industrialFactory.energy?.waterSources?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f046')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.energy.waterSources.map((w: string) => (
                                <span key={w} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(w)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {splitEnumValues(industrialFactory.energy?.sanitation, ["RESEAU_PUBLIC", "FOSSE_INDUSTRIELLE"]).length > 0 && (
                            <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                              <span className="text-gray-500 dark:text-white/50 text-xs">{t('f047')}</span>
                              <div className="flex flex-wrap gap-1.5">
                                {splitEnumValues(industrialFactory.energy?.sanitation, ["RESEAU_PUBLIC", "FOSSE_INDUSTRIELLE"]).map((s: string) => (
                                  <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                                ))}
                              </div>
                            </div>
                        )}
                        {industrialFactory.fireSafety?.network?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs flex items-center gap-1"><Shield className="h-3 w-3 shrink-0" />{t('f048')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.fireSafety.network.map((n: string) => (
                                <span key={n} className="px-2 py-0.5 bg-red-50 text-red-700 text-xs font-bold rounded-full">{L(n)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {industrialFactory.fireSafety?.equipment?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f049')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {industrialFactory.fireSafety.equipment.map((e: string) => (
                                <span key={e} className="px-2 py-0.5 bg-red-50 text-red-700 text-xs font-bold rounded-full">
                                  {L(e)}
                                  {e === "BACHE_EAU" && industrialFactory.fireSafety?.waterReserveLiters
                                    ? ` — ${industrialFactory.fireSafety.waterReserveLiters.toLocaleString("fr-DZ")} L`
                                    : ""}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Description */}
              {announce.shortDescription && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-[#00BFA6]" />{t('f050')}</h2>
                  <p className="text-gray-600 dark:text-white/60 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">{lcName(announce.shortDescription, announce.shortDescriptionAr, announce.shortDescriptionEn)}</p>
                </div>
              )}
            </>
          )}
          {/* ===== FIN SECTION USINE ===== */}

          {/* ===== SECTION CHAMBRE FROIDE ===== */}
          {isColdRoomRental && (
            <>
              {coldRoom && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f026')}</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-6">

                    {/* Col 1 — Configuration & Structure */}
                    {/* Col 1 — Configuration */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                      <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                        <Layers className="h-5 w-5 text-[#00BFA6] mt-0.5 shrink-0" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f030')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {coldRoom.structureType && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f005')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{(L(coldRoom.structureType)).replace(/\s*\([^)]*\)/g, '').trim()}</span>
                          </div>
                        )}
                        {coldRoom.configuration && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f030')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {L(coldRoom.configuration)}
                              {coldRoom.configuration === "ETAGES" && coldRoom.floorsCount ? ` — ${coldRoom.floorsCount} étage(s)` : ""}
                            </span>
                          </div>
                        )}
                        {coldRoom.logistiqueVerticale && coldRoom.logistiqueVerticale !== "AUCUN" && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f051')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {L(coldRoom.logistiqueVerticale)}
                              {coldRoom.logistiqueVerticale === "MONTE_CHARGE" && coldRoom.monteChargeCapacity ? ` — ${coldRoom.monteChargeCapacity} Tonnes` : ""}
                            </span>
                          </div>
                        )}
                        {coldRoom.zoneDechargement?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f052')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.zoneDechargement.map((z: string) => (
                                <span key={z} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(z)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Col 2 — Équipements */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                      <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                        <Zap className="h-5 w-5 text-[#00BFA6] mt-0.5 shrink-0" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f053')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {coldRoom.typeFroid?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f054')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.typeFroid.map((t: string) => (
                                <span key={t} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">{L(t)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.modeDiffusion?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f055')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.modeDiffusion.map((m: string) => (
                                <span key={m} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(m)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.techniqueFroid?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f056')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.techniqueFroid.map((t: string) => (
                                <span key={t} className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">{L(t)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.tracabilite?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f057')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.tracabilite.map((t: string) => (
                                <span key={t} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(t)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.generateur && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f058')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              Oui{coldRoom.generateurKva ? ` — ${coldRoom.generateurKva} KVA` : ""}
                            </span>
                          </div>
                        )}
                        {coldRoom.securiteHumaine && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f059')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{t('f060')}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Col 3 — Localisation et modalités */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                      <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                        <MapPin className="h-5 w-5 text-[#00BFA6] mt-0.5 shrink-0" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f061')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {coldRoom.localisation?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f034')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.localisation.map((l: string) => (
                                <span key={l} className="px-2 py-0.5 bg-[#00BFA6]/10 text-[#00BFA6] text-xs font-bold rounded-full">{L(l)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.accessibilite?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f062')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.accessibilite.map((a: string) => (
                                <span key={a} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(a)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="hidden md:block border-b border-gray-100 dark:border-white/10" />
                        {coldRoom.modeGestion && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f063')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{L(coldRoom.modeGestion)}</span>
                          </div>
                        )}
                        {coldRoom.flexibilite?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f064')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.flexibilite.map((f: string) => (
                                <span key={f} className="px-2 py-0.5 bg-[#00BFA6]/10 text-[#00BFA6] text-xs font-bold rounded-full">{L(f)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.dureeEngagement?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f065')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.dureeEngagement.map((d: string) => (
                                <span key={d} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(d)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Col 4 — Annexes */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                      <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                        <LayoutGrid className="h-5 w-5 text-[#00BFA6] mt-0.5 shrink-0" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f037')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {coldRoom.annexes?.offices != null && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f038')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">{coldRoom.annexes.offices ? "Oui" : "Non"}</span>
                          </div>
                        )}
                        {coldRoom.annexes?.socialLocales?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f039')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.annexes.socialLocales.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.annexes?.hebergement?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f040')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.annexes.hebergement.map((h: string) => (
                                <span key={h} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(h)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {coldRoom.annexes?.security?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f041')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {coldRoom.annexes.security.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Description */}
              {announce.shortDescription && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-[#00BFA6]" />{t('f050')}</h2>
                  <p className="text-gray-600 dark:text-white/60 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">{lcName(announce.shortDescription, announce.shortDescriptionAr, announce.shortDescriptionEn)}</p>
                </div>
              )}
            </>
          )}
          {/* ===== FIN SECTION CHAMBRE FROIDE ===== */}

          {/* ===== SECTION TERRAIN ===== */}
          {(isTerrainRental || isTerrainTouristiqueProperty || isTerrainAgricoleProperty) && (
            <>
              <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f026')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-6">

                  {/* Col 1 — Caractéristiques physiques */}
                  <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                    <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                      <Ruler className="h-5 w-5 text-[#00BFA6] mt-0.5 shrink-0" />
                      <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f066')}</h3>
                    </div>
                    <div className="fiche-rows space-y-0.5 md:space-y-3">
                      {property.landArea != null && (
                        <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f067')}</span>
                          <span className="font-bold text-gray-900 dark:text-white text-sm">{property.landArea} m²</span>
                        </div>
                      )}
                      {property.facadesCount != null && (
                        <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f068')}</span>
                          <span className="font-bold text-gray-900 dark:text-white text-sm">{property.facadesCount} face{Number(property.facadesCount) > 1 ? "s" : ""}</span>
                        </div>
                      )}
                      {terrain?.facadeLength != null && (
                        <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f006')}</span>
                          <span className="font-bold text-gray-900 dark:text-white text-sm">{terrain.facadeLength} ml</span>
                        </div>
                      )}
                      {terrain?.depth != null && (
                        <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f007')}</span>
                          <span className="font-bold text-gray-900 dark:text-white text-sm">{terrain.depth} m</span>
                        </div>
                      )}
                      {terrain?.topographie && (
                        <div className="fiche-row flex flex-col gap-1 py-1.5">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f069')}</span>
                          <span className="font-bold text-gray-900 dark:text-white text-sm">{L(terrain.topographie)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Col 2 — Statut & Documents */}
                  <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                    <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                      <FileText className="h-5 w-5 text-[#00BFA6] mt-0.5 shrink-0" />
                      <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f070')}</h3>
                    </div>
                    <div className="fiche-rows space-y-0.5 md:space-y-3">
                      {terrain?.statutZone?.length > 0 && (
                        <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f071')}</span>
                          <div className="flex flex-wrap gap-1.5">
                            {terrain.statutZone.map((s: string) => (
                              <span key={s} className="px-2 py-0.5 bg-[#00BFA6]/10 text-[#00BFA6] text-xs font-bold rounded-full">{L(s)}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {terrain?.documents?.length > 0 && (
                        <div className="fiche-row flex flex-col gap-2 py-1.5">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f072')}</span>
                          <div className="flex flex-wrap gap-1.5">
                            {terrain.documents.map((d: string) => (
                              <span key={d} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(d)}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Col 3 — Viabilisation (non affiché pour agricole et touristique) */}
                  {!isTerrainAgricoleProperty && !isTerrainTouristiqueProperty && (
                  <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                    <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                      <Zap className="h-5 w-5 text-[#00BFA6] mt-0.5 shrink-0" />
                      <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f013')}</h3>
                    </div>
                    <div className="fiche-rows space-y-0.5 md:space-y-3">
                      <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                        <span className="text-gray-500 dark:text-white/50 text-xs">{t('f073')}</span>
                        <span className={`font-bold text-sm ${terrain?.viabilise ? "text-[#00BFA6]" : "text-orange-600"}`}>
                          {terrain?.viabilise ? t('adLandServiced') : t('adLandNotServiced')}
                        </span>
                      </div>
                      {!terrain?.viabilise && terrain?.raccordements?.length > 0 && (
                        <div className="fiche-row flex flex-col gap-2 py-1.5">
                          <span className="text-gray-500 dark:text-white/50 text-xs">{t('f074')}</span>
                          <div className="flex flex-wrap gap-1.5">
                            {terrain.raccordements.map((r: string) => (
                              <span key={r} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(r)}</span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  )}

                </div>
              </div>

              {/* Description */}
              {announce.shortDescription && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-[#00BFA6]" />{t('f050')}</h2>
                  <p className="text-gray-600 dark:text-white/60 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">{lcName(announce.shortDescription, announce.shortDescriptionAr, announce.shortDescriptionEn)}</p>
                </div>
              )}
            </>
          )}
          {/* ===== FIN SECTION TERRAIN ===== */}

          {/* ===== SECTION HANGAR ===== */}
          {isHangarRental && (
            <>
              {/* Description et type d'utilisation — même emplacement/mise en page que pour les autres types de biens */}
              {hangar && (announce.shortDescription || hangar.usage?.length > 0) && (
                  <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-8">
                          {announce.shortDescription && (
                              <div className="min-w-0">
                                  <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                      <Layers className="h-5 w-5 text-[#00BFA6]" />{t('f050')}</h2>
                                  <p className="text-gray-600 dark:text-white/60 leading-relaxed text-sm md:text-base break-words [overflow-wrap:anywhere]">
                                      {lcName(announce.shortDescription, announce.shortDescriptionAr, announce.shortDescriptionEn)}
                                  </p>
                              </div>
                          )}

                          {hangar.usage?.length > 0 && (
                              <div>
                                  <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                      <Ruler className="h-5 w-5 text-[#00BFA6]" />{t('f075')}</h2>
                                  <div className="flex flex-wrap gap-2">
                                      {hangar.usage.map((u: string) => (
                                          <span key={u} className="px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full bg-[#00BFA6]/10 text-[#00BFA6] font-bold text-[11px] sm:text-sm">{L(u)}</span>
                                      ))}
                                  </div>
                              </div>
                          )}
                      </div>
                  </div>
              )}

              {hangar && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f026')}</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-6">

                    {/* Col 1 — Infrastructure */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <Ruler className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f076')}</h3>
                      </div>

                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {/* Matériaux Infrastructure */}
                        {(hangar.usage?.length > 0 || hangar.toiture?.toleTH40 || hangar.toiture?.panneauxSandwich || hangar.toiture?.autre || hangar.sol?.beton || hangar.sol?.resineEpoxy || hangar.sol?.autre) && (
                          <div className="contents md:block md:space-y-3">
                            {hangar.usage?.length > 0 && (
                              <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                                <span className="text-gray-500 dark:text-white/50 text-xs">{t('f075')}</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {hangar.usage.map((u: string) => (
                                    <span key={u} className="px-2 py-0.5 bg-[#00BFA6]/10 text-[#00BFA6] text-xs font-bold rounded-full">{L(u)}</span>
                                  ))}
                                </div>
                              </div>
                            )}
                            {(hangar.toiture?.toleTH40 || hangar.toiture?.panneauxSandwich || hangar.toiture?.autre) && (
                              <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                                <span className="text-gray-500 dark:text-white/50 text-xs">{t('f077')}</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {hangar.toiture.toleTH40 && <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f078')}</span>}
                                  {hangar.toiture.panneauxSandwich && <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f079')}</span>}
                                  {hangar.toiture.autre && <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f080')}</span>}
                                </div>
                              </div>
                            )}
                            {(hangar.sol?.beton || hangar.sol?.resineEpoxy || hangar.sol?.autre) && (
                              <div className="fiche-row flex flex-col gap-2 py-1.5">
                                <span className="text-gray-500 dark:text-white/50 text-xs">{t('f081')}</span>
                                <div className="flex flex-wrap gap-1.5">
                                  {hangar.sol.beton && <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f082')}</span>}
                                  {hangar.sol.resineEpoxy && <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f083')}</span>}
                                  {hangar.sol.autre && <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f080')}</span>}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Col 2 — Emplacement */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f033')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {hangar.logistics?.situation?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f034')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.logistics.situation.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-[#00BFA6]/10 text-[#00BFA6] text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {hangar.logistics?.accessTransport?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5">
                            <span className="hidden md:inline font-bold text-gray-900 dark:text-white text-sm mb-1">{t('f084')}</span>
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f035')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.logistics.accessTransport.map((a: string) => (
                                <span key={a} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(a)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Col 3 — Annexes & Commodités */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <Layers className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f037')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {hangar.annexes?.offices != null && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f038')}</span>
                            <span className="font-bold text-gray-900 dark:text-white text-sm">
                              {hangar.annexes.offices ? `${t('f019')}${hangar.annexes.officesArea ? ` — ${hangar.annexes.officesArea} m²` : ""}` : t('adNo')}
                            </span>
                          </div>
                        )}
                        {hangar.annexes?.socialLocales?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f039')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.annexes.socialLocales.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {hangar.annexes?.hebergement?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f040')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.annexes.hebergement.map((h: string) => (
                                <span key={h} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(h)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {hangar.annexes?.security?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f041')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.annexes.security.map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Col 4 — Énergie & Fluides + Sécurité incendie */}
                    <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col gap-1.5 md:gap-4">
                      <div className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-[#00BFA6]" />
                        <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white">{t('f042')}</h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-3">
                        {(hangar.energy?.transformerKva != null || hangar.energy?.forceMotrice380) && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f043')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.energy.transformerKva != null && (
                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">Transfo {hangar.energy.transformerKva} KVA</span>
                              )}
                              {hangar.energy.forceMotrice380 && (
                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{t('f044')}</span>
                              )}
                            </div>
                          </div>
                        )}
                        {splitEnumValues(hangar.energy?.gas, ["INDUSTRIEL", "VILLE", "AUCUN"]).filter((g) => g !== "AUCUN").length > 0 && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f045')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {splitEnumValues(hangar.energy?.gas, ["INDUSTRIEL", "VILLE", "AUCUN"]).filter((g) => g !== "AUCUN").map((g: string) => (
                                <span key={g} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(g)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {hangar.energy?.waterSources?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f046')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.energy.waterSources.map((w: string) => (
                                <span key={w} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(w)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {splitEnumValues(hangar.energy?.sanitation, ["RESEAU_PUBLIC", "FOSSE_INDUSTRIELLE"]).length > 0 && (
                          <div className="fiche-row flex flex-col gap-1 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f047')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {splitEnumValues(hangar.energy?.sanitation, ["RESEAU_PUBLIC", "FOSSE_INDUSTRIELLE"]).map((s: string) => (
                                <span key={s} className="px-2 py-0.5 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">{L(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {hangar.fireSafety?.network?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-100 dark:border-white/10">
                            <span className="text-gray-500 dark:text-white/50 text-xs flex items-center gap-1"><Shield className="h-3 w-3 shrink-0" />{t('f048')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.fireSafety.network.map((n: string) => (
                                <span key={n} className="px-2 py-0.5 bg-red-50 text-red-700 text-xs font-bold rounded-full">{L(n)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {hangar.fireSafety?.equipment?.length > 0 && (
                          <div className="fiche-row flex flex-col gap-2 py-1.5">
                            <span className="text-gray-500 dark:text-white/50 text-xs">{t('f085')}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {hangar.fireSafety.equipment.map((e: string) => (
                                <span key={e} className="px-2 py-0.5 bg-red-50 text-red-700 text-xs font-bold rounded-full">
                                  {L(e)}
                                  {e === "BACHE_EAU" && hangar.fireSafety?.waterReserveLiters
                                    ? ` — ${hangar.fireSafety.waterReserveLiters.toLocaleString("fr-DZ")} L`
                                    : ""}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </>
          )}
          {/* ===== FIN SECTION HANGAR ===== */}

          {/* ===== SECTION HÔTEL ===== */}
          {/* Fiche dédiée « Hébergement & Séjour — Hôtel » (mail client du 27/09/2026) : classification
              et cible clientèle, une carte par type de chambre (façon Airbnb : chiffres clés + literie),
              puis les services inclus. Tout est optionnel côté affichage — un champ absent disparaît. */}
          {isHotelRental && hotel && (
            <>
              <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10 flex items-center gap-2">
                  <Star className="h-5 w-5 text-[#00BFA6]" />{t('htlSectionClassification')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 md:gap-6">
                  {hotel.classement && (
                    <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent p-3.5 md:p-3.5 md:p-5 fiche-row flex flex-col gap-2">
                      <span className="text-gray-500 dark:text-white/50 text-xs uppercase tracking-wide font-bold">{t('htlClassement')}</span>
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: Number(hotel.classement) }).map((_, i) => <Star key={i} className="h-5 w-5 fill-current" />)}
                      </div>
                    </div>
                  )}
                  {hotel.cibleClientele && (
                    <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent p-3.5 md:p-3.5 md:p-5 fiche-row flex flex-col gap-2">
                      <span className="text-gray-500 dark:text-white/50 text-xs uppercase tracking-wide font-bold">{t('htlCible')}</span>
                      <span className="font-bold text-gray-900 dark:text-white text-sm leading-snug">{htlLabel('HTL_CIBLE_CLIENTELE', hotel.cibleClientele)}</span>
                    </div>
                  )}
                  {(hotel.ambiance || []).length > 0 && (
                    <div className="rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent p-3.5 md:p-3.5 md:p-5 fiche-row flex flex-col gap-2.5">
                      <span className="text-gray-500 dark:text-white/50 text-xs uppercase tracking-wide font-bold">{t('htlAmbiance')}</span>
                      <div className="flex flex-wrap gap-2">
                        {hotel.ambiance.map((id: string) => (
                          <span key={id} className={tagPrimaryClass}>{htlLabel('HTL_AMBIANCE', id)}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {(hotel.rooms || []).length > 0 && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10 flex items-center gap-2">
                    <BedDouble className="h-5 w-5 text-[#00BFA6]" />{t('htlSectionRooms')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-6">
                    {hotel.rooms.map((room: any, idx: number) => (
                      <div key={idx} className="rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden">
                        <div className="bg-gray-50/60 dark:bg-white/5 px-5 py-3 border-b border-gray-100 dark:border-white/10 flex items-center justify-between gap-3">
                          <h3 className="font-bold text-gray-900 dark:text-white text-[15px]">{htlLabel('HTL_ROOM_TYPES', room.roomType)}</h3>
                          {room.roomCount != null && (
                            <span className="shrink-0 rounded-full bg-[#00BFA6]/10 text-[#00908A] text-xs font-bold px-3 py-1">
                              {room.roomCount} {t('htlSummaryRooms')}
                            </span>
                          )}
                        </div>
                        <div className="p-5 space-y-4">
                          <div className="flex flex-wrap gap-2">
                            {room.surface != null && <span className={tagNeutralClass}>{room.surface} m²</span>}
                            {room.capacity != null && <span className={tagNeutralClass}>{room.capacity} {t('htlSummaryGuests')}</span>}
                            {room.bathroomType && <span className={tagNeutralClass}>{htlLabel('HTL_BATHROOM_TYPES', room.bathroomType)}</span>}
                          </div>
                          {(room.beds || []).length > 0 && (
                            <div className="space-y-1.5 pt-2 border-t border-gray-50 dark:border-white/5">
                              {room.beds.map((bed: any, bi: number) => (
                                <div key={bi} className="flex items-center justify-between gap-2 text-sm">
                                  <span className="text-gray-600 dark:text-white/60">{htlLabel('HTL_BED_TYPES', bed.bedType)}</span>
                                  <span className="font-bold text-gray-900 dark:text-white shrink-0">×{bed.quantity}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {((hotel.lingeMaison || []).length > 0 || (hotel.hygiene || []).length > 0) && (
                <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10 flex items-center gap-2">
                    <Droplet className="h-5 w-5 text-[#00BFA6]" />{t('htlSectionServices')}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:gap-6">
                    {(hotel.lingeMaison || []).length > 0 && (
                      <div>
                        <span className="text-gray-500 dark:text-white/50 text-xs uppercase tracking-wide font-bold block mb-2.5">{t('htlLingeLabel')}</span>
                        <div className="flex flex-wrap gap-2">
                          {hotel.lingeMaison.map((id: string) => (
                            <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-[#00BFA6]/10 text-[#00908A] text-xs font-bold px-3 py-1.5">
                              <Check className="h-3.5 w-3.5" />{htlLabel('HTL_LINGE', id)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {(hotel.hygiene || []).length > 0 && (
                      <div>
                        <span className="text-gray-500 dark:text-white/50 text-xs uppercase tracking-wide font-bold block mb-2.5">{t('htlHygieneLabel')}</span>
                        <div className="flex flex-wrap gap-2">
                          {hotel.hygiene.map((id: string) => (
                            <span key={id} className="inline-flex items-center gap-1.5 rounded-full bg-[#00BFA6]/10 text-[#00908A] text-xs font-bold px-3 py-1.5">
                              <Check className="h-3.5 w-3.5" />{htlLabel('HTL_HYGIENE', id)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
          {/* ===== FIN SECTION HÔTEL ===== */}

          {/* ===== SECTION SHOWROOM ===== */}
          {isShowroomProperty && showroom && (
            <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
              <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f086')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-8">
                {/* Superficies & Dimensions */}
                <div>
                  <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4 flex items-center gap-2"><Ruler className="h-5 w-5 text-[#00BFA6]" />{t('f087')}</h3>
                  <div className="fiche-rows space-y-2">
                    {showroom.surfaces?.terrain != null && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f067')}</span><span className="font-bold">{showroom.surfaces.terrain} m²</span></div>}
                    {showroom.surfaces?.batie != null && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f088')}</span><span className="font-bold">{showroom.surfaces.batie} m²</span></div>}
                    {showroom.dimensions?.niveaux != null && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f089')}</span><span className="font-bold">{showroom.dimensions.niveaux}</span></div>}
                    {showroom.dimensions?.hauteurPlafond != null && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f090')}</span><span className="font-bold">{showroom.dimensions.hauteurPlafond} m</span></div>}
                    {showroom.dimensions?.facadeWidth != null && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f091')}</span><span className="font-bold">{showroom.dimensions.facadeWidth} m</span></div>}
                    {showroom.dimensions?.facadeDepth != null && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f092')}</span><span className="font-bold">{showroom.dimensions.facadeDepth} m</span></div>}
                  </div>
                </div>
                {/* Style & Visibilité */}
                <div className="space-y-4 md:space-y-6">
                  {(showroom.style || showroom.structure) && (
                    <div>
                      <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4 flex items-center gap-2"><Building2 className="h-5 w-5 text-[#00BFA6]" />{t('f093')}</h3>
                      <div className="fiche-rows space-y-2">
                        {showroom.style && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f094')}</span><span className="font-bold">{L(showroom.style)}</span></div>}
                        {showroom.structure && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f005')}</span><span className="font-bold">{L(showroom.structure)}</span></div>}
                      </div>
                    </div>
                  )}
                  {showroom.visibilite && (
                    <div>
                      <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4 flex items-center gap-2"><MapPin className="h-5 w-5 text-[#00BFA6]" />{t('f095')}</h3>
                      <div className="fiche-rows space-y-2">
                        <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f096')}</span><span className="font-bold">{showroom.visibilite.autoroute ? "Oui" : "Non"}</span></div>
                        {showroom.visibilite.axeRoutier && <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f097')}</span><span className="font-bold">{showroom.visibilite.axeRoutier}</span></div>}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* ===== FIN SECTION SHOWROOM ===== */}

          {/* ===== SECTION LOCAL COMMERCIAL ===== */}
          {isLocalCommercialProperty && local && (
            <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
              <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f098')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-8">
                {/* Environnement & Usage */}
                <div className="space-y-4 md:space-y-6">
                  {local.environnement && (
                    <div>
                      <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-3 flex items-center gap-2"><MapPin className="h-5 w-5 text-[#00BFA6]" />{t('f099')}</h3>
                      <div className="fiche-rows space-y-1 text-sm">
                        <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f100')}</span><span className="font-bold">{L(local.environnement)}</span></div>
                        {local.environnementAutre && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f101')}</span><span className="font-bold">{local.environnementAutre}</span></div>}
                      </div>
                    </div>
                  )}
                  {local.emplacement && (
                    <div>
                      <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-3 flex items-center gap-2"><Truck className="h-5 w-5 text-[#00BFA6]" />{t('f102')}</h3>
                      <div className="fiche-rows space-y-1 text-sm">
                        {local.emplacement.zoneType && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f103')}</span><span className="font-bold">{L(local.emplacement.zoneType)}</span></div>}
                        {local.emplacement.fluxPieton && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f104')}</span><span className="font-bold">{L(local.emplacement.fluxPieton)}</span></div>}
                        {local.emplacement.fluxVehicules && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f105')}</span><span className="font-bold">{L(local.emplacement.fluxVehicules)}</span></div>}
                      </div>
                    </div>
                  )}
                  {local.usage && (
                    <div>
                      <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-3 flex items-center gap-2"><Key className="h-5 w-5 text-[#00BFA6]" />{t('f106')}</h3>
                      <span className="inline-block bg-[#00BFA6]/10 text-[#00BFA6] px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-sm font-bold">{L(local.usage)}</span>
                    </div>
                  )}
                </div>
                {/* Dimensions */}
                <div>
                  <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4 flex items-center gap-2"><Ruler className="h-5 w-5 text-[#00BFA6]" />{t('f087')}</h3>
                  <div className="fiche-rows space-y-2 text-sm">
                    {local.surfaces?.total != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f107')}</span><span className="font-bold">{local.surfaces.total} m²</span></div>}
                    {local.surfaces?.vitrineLongueur != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f108')}</span><span className="font-bold">{local.surfaces.vitrineLongueur} ml</span></div>}
                    {local.surfaces?.largeur != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f007')}</span><span className="font-bold">{local.surfaces.largeur} m</span></div>}
                    {local.surfaces?.profondeur != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f092')}</span><span className="font-bold">{local.surfaces.profondeur} m</span></div>}
                    {local.surfaces?.hauteurPlafond != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f090')}</span><span className="font-bold">{local.surfaces.hauteurPlafond} m</span></div>}
                    {local.mezzanine?.present === true && (
                      <div className="contents md:block mt-2 pt-2 border-t border-gray-100 dark:border-white/10">
                        <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f109')}</span><span className="font-bold text-[#00BFA6]">{t('f019')}</span></div>
                        {local.mezzanine.surface != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f110')}</span><span className="font-bold">{local.mezzanine.surface} m²</span></div>}
                      </div>
                    )}
                    {local.style && <div className="fiche-line flex justify-between gap-3 mt-2"><span className="text-gray-500 dark:text-white/50">{t('f094')}</span><span className="font-bold">{L(local.style)}</span></div>}
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ===== FIN SECTION LOCAL COMMERCIAL ===== */}

          {/* ===== SECTION BLOC ADMINISTRATIF ===== */}
          {isBlocAdministratifProperty && bloc && (
            <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
              <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f111')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-8">
                {/* Structure */}
                <div>
                  <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4 flex items-center gap-2"><Building2 className="h-5 w-5 text-[#00BFA6]" />{t('f005')}</h3>
                  <div className="fiche-rows space-y-2 text-sm">
                    {bloc.surfaces?.terrain != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f067')}</span><span className="font-bold">{bloc.surfaces.terrain} m²</span></div>}
                    {bloc.surfaces?.batie != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f112')}</span><span className="font-bold">{bloc.surfaces.batie} m²</span></div>}
                    {bloc.structure?.etages != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f113')}</span><span className="font-bold">{bloc.structure.etages}</span></div>}
                    {bloc.structure?.facades != null && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f012')}</span><span className="font-bold">{bloc.structure.facades}</span></div>}
                    <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f114')}</span><span className="font-bold">{bloc.structure?.sousSol ? "Oui" : "Non"}</span></div>
                  </div>
                </div>
                {/* Espace */}
                <div>
                  <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4 flex items-center gap-2"><Users className="h-5 w-5 text-[#00BFA6]" />{t('f115')}</h3>
                  <div className="fiche-rows space-y-2 text-sm">
                    {bloc.espace?.typeEspace && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f116')}</span><span className="font-bold">{L(bloc.espace.typeEspace)}</span></div>}
                    {bloc.espace?.typeCloisonnement?.length > 0 && (
                      <div className="fiche-row py-1 md:py-0">
                        <span className="text-gray-500 dark:text-white/50 block md:mb-1">{t('f117')}</span>
                        <div className="flex flex-wrap gap-1">{bloc.espace.typeCloisonnement.map((c: string) => <span key={c} className="bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 px-2 py-0.5 rounded text-xs font-medium">{L(c)}</span>)}</div>
                      </div>
                    )}
                  </div>
                </div>
                {/* Connectivité */}
                <div>
                  <h3 className="text-sm sm:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4 flex items-center gap-2"><Zap className="h-5 w-5 text-[#00BFA6]" />{t('f118')}</h3>
                  <div className="fiche-rows space-y-2 text-sm">
                    {bloc.connectivite?.type && <div className="fiche-line flex justify-between gap-3"><span className="text-gray-500 dark:text-white/50">{t('f119')}</span><span className="font-bold">{L(bloc.connectivite.type)}</span></div>}
                    {bloc.connectivite?.typeConnexion?.length > 0 && (
                      <div className="fiche-row py-1 md:py-0">
                        <span className="text-gray-500 dark:text-white/50 block md:mb-1">{t('f120')}</span>
                        <div className="flex flex-wrap gap-1">{bloc.connectivite.typeConnexion.map((c: string) => <span key={c} className="bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 px-2 py-0.5 rounded text-xs font-medium">{L(c)}</span>)}</div>
                      </div>
                    )}
                    {bloc.connectivite?.equipementServeur?.length > 0 && (
                      <div className="fiche-row py-1 md:py-0 md:mt-2">
                        <span className="text-gray-500 dark:text-white/50 block md:mb-1">{t('f121')}</span>
                        <div className="flex flex-wrap gap-1">{bloc.connectivite.equipementServeur.map((e: string) => <span key={e} className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-xs font-medium">{L(e)}</span>)}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ===== FIN SECTION BLOC ADMINISTRATIF ===== */}

          {/* ===== SECTION TERRAIN AGRICOLE ===== */}
          {isTerrainAgricoleProperty && terrain?.agricole && (
            <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
              <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f122')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-8">
                <div className="fiche-rows space-y-0.5 md:space-y-4">
                  {(terrain.agricole.unite) && (
                    <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f123')}</span><span className="font-bold">{L(terrain.agricole.unite)}</span></div>
                  )}
                  {terrain.agricole.vocation?.length > 0 && (
                    <div className="fiche-row py-1 md:py-0">
                      <span className="text-sm text-gray-500 dark:text-white/50 block md:mb-2">{t('f124')}</span>
                      <div>
                        <div className="flex flex-wrap justify-end md:justify-start gap-1.5 md:gap-2">{terrain.agricole.vocation.map((v: string) => <span key={v} className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">{L(v)}</span>)}</div>
                        {terrain.agricole.vocationAutre && <p className="text-sm text-gray-600 dark:text-white/60 mt-2">{terrain.agricole.vocationAutre}</p>}
                      </div>
                    </div>
                  )}
                  {terrain.agricole.ensoleillement && (
                    <div className="fiche-line flex justify-between gap-3 text-sm"><span className="text-gray-500 dark:text-white/50">{t('f125')}</span><span className="font-bold">{L(terrain.agricole.ensoleillement)}</span></div>
                  )}
                </div>
                <div className="fiche-rows space-y-0.5 md:space-y-4">
                  {terrain.agricole.ressourcesEau?.length > 0 && (
                    <div className="fiche-row py-1 md:py-0">
                      <span className="text-sm text-gray-500 dark:text-white/50 block md:mb-2">{t('f126')}</span>
                      <div>
                        <div className="flex flex-wrap justify-end md:justify-start gap-1.5 md:gap-2">{terrain.agricole.ressourcesEau.map((r: string) => <span key={r} className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">{L(r)}</span>)}</div>
                        {terrain.agricole.debitForage && <p className="text-sm text-gray-600 dark:text-white/60 mt-1">Débit forage : {terrain.agricole.debitForage} m³/h</p>}
                      </div>
                    </div>
                  )}
                  {terrain.agricole.exposition?.length > 0 && (
                    <div className="fiche-row py-1 md:py-0">
                      <span className="text-sm text-gray-500 dark:text-white/50 block md:mb-2">{t('f127')}</span>
                      <div className="flex flex-wrap gap-2">{terrain.agricole.exposition.map((e: string) => <span key={e} className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">{L(e)}</span>)}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* ===== FIN SECTION TERRAIN AGRICOLE ===== */}

          {/* Nouvelle section : Description et informations spécifiques */}
          {!isSpecialRental && !isSaleDemolition && (announce.shortDescription || property.usageType || buildingUsageTypes.length > 0) && (
              <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mb-4 sm:mb-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-8">
                      {/* Description Courte */}
                      {announce.shortDescription && (
                          <div className="min-w-0 md:col-span-2">
                              <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                  <Layers className="h-5 w-5 text-[#00BFA6]" />{t('f050')}</h2>
                              <p className="text-gray-600 dark:text-white/60 leading-relaxed text-sm md:text-base break-words [overflow-wrap:anywhere]">
                                  {lcName(announce.shortDescription, announce.shortDescriptionAr, announce.shortDescriptionEn)}
                              </p>
                          </div>
                      )}

                      {/* Cadre et mode de vie — environnement (choix multiple) : sur la même ligne que « Usage », sous la description pleine largeur */}
                      {buildingUsageTypes.length > 0 && (
                          <div className="min-w-0">
                              <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                  <Users className="h-5 w-5 text-[#00BFA6]" />{t('f128')}</h2>
                              <div className="flex flex-wrap gap-2">
                                  {buildingUsageTypes.map((u: string) => (
                                      <span key={u} className="px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full bg-[#00BFA6]/10 text-[#00BFA6] font-bold text-[11px] sm:text-sm">
                                          {L(u)}
                                      </span>
                                  ))}
                              </div>
                          </div>
                      )}

                      {/* Usage / Type d'accès — choix unique (villa / niveau de villa) */}
                      {property.usageType && normalizedPropertyType !== "IMMEUBLE_RESIDENTIEL" && (
                          <div className="min-w-0">
                              <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                  <Users className="h-5 w-5 text-[#00BFA6]" />
                                  {normalizedPropertyType === "NIVEAU_VILLA" ? t('f181') : t('f180')}
                              </h2>
                              <div className="flex gap-4">
                                  {property.usageType === 'UNIQUE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f129')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f130')}</span>
                                      </div>
                                  ) : property.usageType === 'SEPARE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f131')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f132')}</span>
                                      </div>
                                  ) : property.usageType === 'ENTREE_INDEPENDANTE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f133')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f134')}</span>
                                      </div>
                                  ) : property.usageType === 'ENTREE_COMMUNE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f135')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f136')}</span>
                                      </div>
                                  ) : property.usageType === 'QUARTIER_OUVERT' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f137')}</span>
                                      </div>
                                  ) : property.usageType === 'RESIDENCE_CLOTUREE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f138')}</span>
                                      </div>
                                  ) : property.usageType === 'PROMOTION_IMMOBILIERE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f139')}</span>
                                      </div>
                                  ) : (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{L(property.usageType)}</span>
                                      </div>
                                  )}
                              </div>
                          </div>
                      )}

                  </div>
              </div>
          )}

          {/* Informations Générales (Detailed) - Résidentiel uniquement */}
          {!isSpecialRental && <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10">
              <h2 className="text-base sm:text-2xl font-bold text-gray-900 dark:text-white mb-2.5 pb-2 sm:mb-8 sm:pb-4 border-b border-gray-100 dark:border-white/10">{t('f026')}</h2>

              <div className={isSaleDemolition ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 md:gap-6" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-6"}>
                  {/* Colonne 01: Espace de Vie */}
                  {!isSaleDemolition && (
                  <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                      <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                          <BedDouble className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                          <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">
                              {normalizedPropertyType === "APPARTEMENT_COMMERCIAL" ? t('adSpaceExploited') : t('adLivingSpace')}
                          </h3>
                      </div>
                      <div className="fiche-rows md:space-y-4 flex-1">
                          <div className="flex justify-between items-center gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                              <span className="text-gray-500 dark:text-white/50 text-[13px] md:text-sm">{t('f140')}</span>
                              <span className="font-bold text-gray-900 dark:text-white">{property.nbPieces || 0}</span>
                          </div>
                          <div className="flex justify-between items-center gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                              <span className="text-gray-500 dark:text-white/50 text-[13px] md:text-sm">{t('f141')}</span>
                              <span className="font-bold text-gray-900 dark:text-white">{property.nbSuites || 0}</span>
                          </div>
                          <div className="flex justify-between items-center gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                              <span className="text-gray-500 dark:text-white/50 text-[13px] md:text-sm">{t('f142')}</span>
                              <span className="font-bold text-gray-900 dark:text-white">{property.nbLivingRooms || 0}</span>
                          </div>
                          <div className="flex justify-between items-center gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                              <span className="text-gray-500 dark:text-white/50 text-[13px] md:text-sm">{t('f143')}</span>
                              <span className="font-bold text-gray-900 dark:text-white">{property.nbToilets || 0}</span>
                          </div>
                          <div className="flex justify-between items-center gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                              <span className="text-gray-500 dark:text-white/50 text-[13px] md:text-sm">{t('f144')}</span>
                              <span className="font-bold text-gray-900 dark:text-white">{property.nbBathrooms || 0}</span>
                          </div>
                          <div className="fiche-row flex flex-col gap-2 pt-1">
                              <span className="text-gray-500 dark:text-white/50 text-sm">{t('f145')}</span>
                              <div className="flex flex-wrap gap-2">
                                  {bathroomTypes.length > 0 ? (
                                      bathroomTypes.map((t, i) => (
                                          <span key={i} className={tagNeutralClass}>
                                              {L(t)}
                                          </span>
                                      ))
                                  ) : (
                                      (property.bathroomType === 'LES_DEUX' || property.bathroomType === 'both') ? (
                                          <>
                                              <span className={tagNeutralClass}>{t('f146')}</span>
                                              <span className={tagNeutralClass}>{t('f147')}</span>
                                          </>
                                      ) : property.bathroomType ? (
                                          <span className={tagNeutralClass}>
                                              {L(property.bathroomType)}
                                          </span>
                                      ) : null
                                  )}
                              </div>
                          </div>
                      </div>
                  </div>
                  )}

                  {/* Colonne 02: Cuisine et équipements */}
                  {!isSaleDemolition && normalizedPropertyType !== "IMMEUBLE_RESIDENTIEL" && (
                  <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                      <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                          <Wind className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                          <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">
                              <span className="xl:hidden">{t('f148')}</span>
                              <span className="hidden xl:inline">{t('f149')}</span>
                          </h3>
                      </div>
                      <div className="fiche-rows space-y-0.5 md:space-y-4 flex-1">
                          <div className="fiche-row flex flex-col gap-2 border-b border-gray-50 dark:border-white/5 pb-1.5 md:pb-4">
                              <span className="text-gray-500 dark:text-white/50 text-sm">{t('f150')}</span>
                              {property.kitchenType && (
                                  <span className={tagPrimaryClass}>
                                      {L(property.kitchenType)}
                                  </span>
                              )}
                          </div>
                          <div className="fiche-row flex flex-col gap-3 py-1.5 md:py-0">
                              <span className="text-gray-500 dark:text-white/50 text-sm">{t('f053')}</span>
                              <div className="flex flex-wrap gap-2">
                                  {kitchenEquipments.length > 0 ? (
                                      kitchenEquipments.map((k, i) => (
                                          <span key={i} className={tagNeutralClass}>
                                              {getEquipmentLabel(k)}
                                          </span>
                                      ))
                                  ) : kitchens.length > 0 ? (
                                      kitchens.map((k, i) => (
                                          <span key={i} className={tagNeutralClass}>
                                              {k.label}
                                          </span>
                                      ))
                                  ) : (
                                      <span className="text-gray-400 dark:text-white/40 text-xs italic">{t('f151')}</span>
                                  )}
                              </div>
                          </div>
                      </div>
                  </div>
                  )}

                  {/* Colonne 02 (Immeuble): Composition de l'immeuble */}
                  {normalizedPropertyType === "IMMEUBLE_RESIDENTIEL" && !isSaleBuildingDemolition && buildingTypology && (
                      <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                          <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                              <Building2 className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                              <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f152')}</h3>
                          </div>
                          <div className="fiche-rows space-y-0.5 md:space-y-3 flex-1">
                              {buildingTypology.apartmentTypology && (
                                  <div className="flex justify-between items-center gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                                      <span className="text-gray-500 dark:text-white/50 text-sm">{t('f153')}</span>
                                      <span className="font-bold text-gray-900 dark:text-white">{buildingTypology.apartmentTypology}</span>
                                  </div>
                              )}
                              {buildingTypology.totalApartments !== undefined && (
                                  <div className="flex justify-between items-center gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                                      <span className="text-gray-500 dark:text-white/50 text-sm">{t('f154')}</span>
                                      <span className="font-bold text-gray-900 dark:text-white">{buildingTypology.totalApartments}</span>
                                  </div>
                              )}
                              {(buildingTypology.apartmentTypologies?.length || buildingTypology.apartmentTypologiesOther?.length) && (
                                  <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                                      <span className="text-gray-500 dark:text-white/50 text-sm">{t('f155')}</span>
                                      <div className="flex flex-wrap gap-2">
                                          {[...(Array.isArray(buildingTypology.apartmentTypologies) ? buildingTypology.apartmentTypologies : []), ...(Array.isArray(buildingTypology.apartmentTypologiesOther) ? buildingTypology.apartmentTypologiesOther : [])].map((t: string, i: number) => (
                                              <span key={i} className={tagNeutralClass}>
                                                  {t}
                                              </span>
                                          ))}
                                      </div>
                                  </div>
                              )}
                              {(Array.isArray(buildingTypology.apartmentStyle) ? buildingTypology.apartmentStyle.length > 0 : !!buildingTypology.apartmentStyle) && (
                                  <div className="fiche-row flex flex-col gap-2 py-1.5 border-b border-gray-50 dark:border-white/5">
                                      <span className="text-gray-500 dark:text-white/50 text-sm">{t('f156')}</span>
                                      <div className="flex flex-wrap gap-1.5">
                                          {(Array.isArray(buildingTypology.apartmentStyle) ? buildingTypology.apartmentStyle : [buildingTypology.apartmentStyle]).map((s: string, i: number) => (
                                              <span key={i} className="px-2.5 py-1 bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-white/70 text-xs font-bold rounded-full">
                                                  {s === "SIMPLEX" ? "Simplex" : s === "DUPLEX" ? "Duplex" : s === "TRIPLEX" ? "Triplex" : s}
                                              </span>
                                          ))}
                                      </div>
                                  </div>
                              )}
                              {buildingTypology.mode === "SIMILAIRES" ? (
                                  (property.area !== undefined && property.area !== null && Number(property.area) > 0) ? (
                                      <div className="flex justify-between items-center gap-2 py-1.5">
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f018')}</span>
                                          <span className="font-bold text-gray-900 dark:text-white">{property.area} m²</span>
                                      </div>
                                  ) : (
                                      <div className="flex justify-between items-center gap-2 py-1.5">
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f018')}</span>
                                          <span className="text-gray-400 dark:text-white/40 text-xs italic">{t('f014')}</span>
                                      </div>
                                  )
                              ) : (
                                  buildingTypology.surfaceMode && (
                                      <div className="flex justify-between items-center gap-2 py-1.5">
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f018')}</span>
                                          <span className="font-bold text-gray-900 dark:text-white">{buildingTypology.surfaceMode === "UNIQUE" ? "Unique" : buildingTypology.surfaceMode === "MULTI" ? "Multi-surfaces" : buildingTypology.surfaceMode}</span>
                                      </div>
                                  )
                              )}
                          </div>
                      </div>
                  )}

                  {/* Colonne 03: Commodités et compteurs */}
                  <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                      <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                          <Check className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                          <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f157')}</h3>
                      </div>
                      {/* Mise en page revue le 08/11/2026 (retour client, mobile) : une ligne par famille —
                          intitulé à gauche dans une colonne fixe, étiquettes à droite — au lieu de titres
                          empilés de tailles inégales ; compteurs en trois tuiles sur une seule ligne. */}
                      {(() => {
                          const otherAmenities = [...conveniences, ...heaters, ...otherPieces, ...advantages].slice(0, 10)
                          const rows = [
                              { key: 'ext', label: t('f158'), items: (exteriorFeatures || []).map((item: any) => getEquipmentLabel(item)) },
                              { key: 'heat', label: t('f159'), items: property.heatingType ? [L(property.heatingType)] : [] },
                              { key: 'ac', label: t('f160'), items: property.acType ? [L(property.acType)] : [] },
                              { key: 'sec', label: t('f041'), items: (securityFeatures || []).map((item: any) => getEquipmentLabel(item)) },
                              { key: 'con', label: t('f118'), items: (connectivityFeatures || []).map((item: any) => getEquipmentLabel(item)) },
                              { key: 'oth', label: t('f161'), items: otherAmenities.map((item: any) => item.label) },
                          ].filter((r) => r.items.length > 0)
                          const counterValue = (v: string) => (v === 'INDIVIDUAL' || v === 'INDIVIDUEL' ? 'Individuel' : 'Collectif')
                          const counters = [
                              { key: 'water', v: property.waterCounter, label: t('f046'), cls: 'bg-blue-50/60 border-blue-100 text-blue-700 dark:bg-blue-500/10 dark:border-blue-400/20 dark:text-blue-300', strong: 'text-blue-900 dark:text-blue-200' },
                              { key: 'elec', v: property.elecCounter, label: t('f043'), cls: 'bg-yellow-50/60 border-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:border-yellow-400/20 dark:text-yellow-300', strong: 'text-yellow-900 dark:text-yellow-200' },
                              { key: 'gas', v: property.gasCounter, label: t('f045'), cls: 'bg-orange-50/60 border-orange-100 text-orange-700 dark:bg-orange-500/10 dark:border-orange-400/20 dark:text-orange-300', strong: 'text-orange-900 dark:text-orange-200' },
                          ].filter((c) => !!c.v)
                          return (
                              <div className="flex-1 flex flex-col">
                                  {rows.length > 0 ? (
                                      <dl className="fiche-rows md:divide-y divide-gray-100 dark:divide-white/10">
                                          {rows.map((r) => (
                                              <div key={r.key} className="fiche-row md:grid md:grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-3 md:py-3 first:pt-0 items-start">
                                                  <dt className="text-[13px] md:text-xs font-medium md:font-bold text-gray-500 dark:text-white/50 leading-snug md:pt-1.5 break-words">{r.label}</dt>
                                                  <dd className="flex flex-wrap justify-end md:justify-start gap-1.5 min-w-0">
                                                      {r.items.map((label: string, idx: number) => (
                                                          <span key={`${r.key}-${idx}`} className={tagNeutralClass}>{label}</span>
                                                      ))}
                                                  </dd>
                                              </div>
                                          ))}
                                      </dl>
                                  ) : (
                                      <span className="text-gray-400 dark:text-white/40 text-xs italic">{t('f014')}</span>
                                  )}

                                  {counters.length > 0 && (
                                      <div className="mt-1.5 pt-1.5 md:mt-4 md:pt-4 border-t border-gray-100 dark:border-white/10">
                                          <h4 className="text-xs font-bold text-gray-500 dark:text-white/50 uppercase tracking-wider mb-1.5 md:mb-2.5">{t('f162')}</h4>
                                          <div className="grid grid-cols-3 gap-2">
                                              {counters.map((c) => (
                                                  <div key={c.key} className={cn('rounded-lg border px-2 py-1 md:py-2 text-center min-w-0', c.cls)}>
                                                      <div className="text-[10px] font-bold uppercase truncate">{c.label}</div>
                                                      <div className={cn('text-[11px] font-black mt-0.5 truncate', c.strong)}>{counterValue(c.v)}</div>
                                                  </div>
                                              ))}
                                          </div>
                                      </div>
                                  )}
                              </div>
                          )
                      })()}
                  </div>

                  {isSaleDemolition && (
                      <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                          <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                              <FileText className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                              <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f163')}</h3>
                          </div>
                          <div className="space-y-0.5 md:space-y-4 flex-1">
                              <div className="flex flex-wrap gap-2">
                                  {legalDocuments.length > 0 ? (
                                      legalDocuments.map((d: string, i: number) => (
                                          <span key={i} className={tagNeutralClass}>
                                              {getLegalDocumentLabel(d)}
                                          </span>
                                      ))
                                  ) : (
                                      <span className="text-gray-400 dark:text-white/40 text-xs italic">{t('f014')}</span>
                                  )}
                              </div>
                          </div>
                      </div>
                  )}

                  {isSaleDemolition && (
                      <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                          <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                              <Handshake className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                              <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f164')}</h3>
                          </div>
                          <div className="fiche-rows space-y-0.5 md:space-y-4 flex-1">
                              <div className="fiche-row py-1.5 md:py-0">
                                  <h4 className="text-sm font-medium md:font-bold text-gray-500 md:text-gray-900 dark:text-white/50 md:dark:text-white md:mb-2">{t('f165')}</h4>
                                  <div className="flex flex-wrap gap-2">
                                      <span className={acceptsBankCreditValue === "YES" ? tagPrimaryClass : tagNeutralClass}>{acceptsBankCreditLabel}</span>
                                  </div>
                              </div>
                          </div>
                      </div>
                  )}

                  {isSale && !isSaleDemolition && (
                      <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                          <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                              <Handshake className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                              <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f164')}</h3>
                          </div>
                          <div className="fiche-rows space-y-0.5 md:space-y-5 flex-1">
                              <div className="fiche-row py-1.5 md:py-0">
                                  <h4 className="text-sm font-medium md:font-bold text-gray-500 md:text-gray-900 dark:text-white/50 md:dark:text-white md:mb-2">{t('f165')}</h4>
                                  <div className="flex flex-wrap gap-2">
                                      <span className={acceptsBankCreditValue === "YES" ? tagPrimaryClass : tagNeutralClass}>{acceptsBankCreditLabel}</span>
                                  </div>
                              </div>
                              <div className="fiche-row py-1.5 md:pb-0 md:pt-3 border-t border-gray-100 dark:border-white/10">
                                  <h4 className="text-sm font-medium md:font-bold text-gray-500 md:text-gray-900 dark:text-white/50 md:dark:text-white md:mb-2">{t('f163')}</h4>
                                  <div className="flex flex-wrap gap-2">
                                      {legalDocuments.length > 0 ? (
                                          legalDocuments.map((d: string, i: number) => (
                                              <span key={i} className={tagNeutralClass}>
                                                  {getLegalDocumentLabel(d)}
                                              </span>
                                          ))
                                      ) : (
                                          <span className="text-gray-400 dark:text-white/40 text-xs italic">{t('f014')}</span>
                                      )}
                                  </div>
                              </div>
                          </div>
                      </div>
                  )}

                  {isRental && (
                      <div className="fiche-section rounded-2xl border border-gray-100 dark:border-white/10 bg-gray-50/40 dark:bg-transparent md:p-5 flex flex-col">
                          <div className="flex items-start gap-2 md:min-h-[40px] mb-1.5 md:mb-3">
                              <Search className="h-5 w-5 text-[#00BFA6] mt-0.5" />
                              <h3 className="text-sm md:text-[17px] font-bold text-gray-900 dark:text-white leading-tight">{t('f167')}</h3>
                          </div>
                          <div className="fiche-rows space-y-0.5 md:space-y-4 flex-1">
                              <div className="fiche-row flex flex-col gap-1.5 py-1.5 border-b border-gray-50 dark:border-white/5">
                                  <span className="text-gray-500 dark:text-white/50 text-sm">{t('f168')}</span>
                                  {(() => {
                                      const rentalUsageList: string[] = property.rentalUsage
                                          ? (typeof property.rentalUsage === 'string' && property.rentalUsage.startsWith('['))
                                              ? JSON.parse(property.rentalUsage)
                                              : [property.rentalUsage]
                                          : [];
                                      return rentalUsageList.length > 0 ? (
                                          <div className="flex flex-wrap gap-1.5 mt-0.5">
                                              {rentalUsageList.map((u: string, i: number) => (
                                                  <span key={i} className={tagPrimaryClass}>{L(u)}</span>
                                              ))}
                                          </div>
                                      ) : (
                                          <span className="font-bold text-gray-900 dark:text-white text-sm">{t('f014')}</span>
                                      );
                                  })()}
                              </div>
                              <div className="fiche-row flex flex-col gap-1.5 py-1.5 border-b border-gray-50 dark:border-white/5">
                                  <span className="text-gray-500 dark:text-white/50 text-sm">{t('f169')}</span>
                                  <span className="font-bold text-gray-900 dark:text-white text-sm">
                                      {property.depositMonths > 0 
                                          ? `${property.depositMonths} Mois` 
                                          : 'Aucune Caution'}
                                  </span>
                              </div>
                              <div className="fiche-row flex flex-col gap-1.5 py-1.5 border-b border-gray-50 dark:border-white/5">
                                  <span className="text-gray-500 dark:text-white/50 text-sm">{t('f170')}</span>
                                  <span className="font-bold text-gray-900 dark:text-white text-sm">
                                      {property.chargesIncluded === 1 || property.chargesIncluded === true || String(property.chargesIncluded).trim() === '1' || String(property.chargesIncluded).trim() === '01' || String(property.chargesIncluded).toLowerCase() === 'true'
                                          ? 'Charges incluses' 
                                          : 'Sans charges'}
                                  </span>
                              </div>
                              <div className="fiche-row flex flex-col gap-1.5 py-1.5 border-b border-gray-50 dark:border-white/5">
                                  <span className="text-gray-500 dark:text-white/50 text-sm">{t('f171')}</span>
                                  <span className="font-bold text-[#00BFA6] text-sm">
                                      {property.availableDate
                                          ? (() => {
                                              try {
                                                  const dateObj = new Date(property.availableDate);
                                                  if (!isNaN(dateObj.getTime())) {
                                                      return `À partir du ${dateObj.toLocaleDateString('fr-FR')}`;
                                                  }
                                                  return 'Immédiate';
                                              } catch (e) {
                                                  return 'Immédiate';
                                              }
                                          })()
                                          : 'Immédiate'}
                                  </span>
                              </div>
                          </div>
                      </div>
                  )}
              </div>
          </div>}

          {isSaleDemolition && (announce.shortDescription || property.usageType || buildingUsageTypes.length > 0) && (
              <div className="bg-white dark:bg-white/5 p-4 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/10 mt-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-8">
                      {announce.shortDescription && (
                          <div className="min-w-0">
                              <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                  <Layers className="h-5 w-5 text-[#00BFA6]" />{t('f050')}</h2>
                              <p className="text-gray-600 dark:text-white/60 leading-relaxed text-sm md:text-base break-words [overflow-wrap:anywhere]">
                                  {lcName(announce.shortDescription, announce.shortDescriptionAr, announce.shortDescriptionEn)}
                              </p>
                          </div>
                      )}

                      {buildingUsageTypes.length > 0 && (
                          <div>
                              <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                  <Users className="h-5 w-5 text-[#00BFA6]" />{t('f128')}</h2>
                              <div className="flex flex-wrap gap-2">
                                  {buildingUsageTypes.map((u: string) => (
                                      <span key={u} className="px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full bg-[#00BFA6]/10 text-[#00BFA6] font-bold text-[11px] sm:text-sm">
                                          {L(u)}
                                      </span>
                                  ))}
                              </div>
                          </div>
                      )}

                      {property.usageType && normalizedPropertyType !== "IMMEUBLE_RESIDENTIEL" && (
                          <div>
                              <h2 className="text-sm sm:text-xl font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-4 flex items-center gap-2">
                                  <Users className="h-5 w-5 text-[#00BFA6]" />
                                  {normalizedPropertyType === "NIVEAU_VILLA" ? t('f181') : t('f180')}
                              </h2>
                              <div className="flex gap-4">
                                  {property.usageType === 'UNIQUE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f129')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f130')}</span>
                                      </div>
                                  ) : property.usageType === 'SEPARE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f131')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f132')}</span>
                                      </div>
                                  ) : property.usageType === 'ENTREE_INDEPENDANTE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f133')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f134')}</span>
                                      </div>
                                  ) : property.usageType === 'ENTREE_COMMUNE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f135')}</span>
                                          <span className="text-gray-500 dark:text-white/50 text-sm">{t('f136')}</span>
                                      </div>
                                  ) : property.usageType === 'QUARTIER_OUVERT' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f137')}</span>
                                      </div>
                                  ) : property.usageType === 'RESIDENCE_CLOTUREE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f138')}</span>
                                      </div>
                                  ) : property.usageType === 'PROMOTION_IMMOBILIERE' ? (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{t('f139')}</span>
                                      </div>
                                  ) : (
                                      <div className="flex flex-col gap-1 w-full sm:py-2">
                                          <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-lg">{L(property.usageType)}</span>
                                      </div>
                                  )}
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          )}
      </div>
      </div>
      
      {/* Contact Modal — vrai envoi vers /messages (nécessite d'être connecté) */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-white/5 rounded-3xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/10 bg-gray-50/50 dark:bg-transparent">
                    <h3 className="font-bold text-gray-900 dark:text-white text-xl flex items-center gap-2">
                        <Mail className="h-5 w-5 text-[#00BFA6]" />
                        {t("contactAdvertiser")}
                    </h3>
                    <button
                        onClick={() => { setIsContactModalOpen(false); setMessageSent(false); setMessageError(""); }}
                        className="p-2 hover:bg-white dark:hover:bg-white/10 rounded-full transition-colors text-gray-400 dark:text-white/40 hover:text-gray-600 dark:hover:text-white/70 shadow-sm"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="p-6">
                    {!currentUserId ? (
                        <div className="text-center py-4">
                            <p className="text-gray-600 dark:text-white/60 mb-5">{t("messageLoginPrompt")}</p>
                            <Link href="/auth/login" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#00BFA6] hover:bg-[#00908A] text-white rounded-xl font-bold">
                                {t("messageLoginCta")}
                            </Link>
                        </div>
                    ) : messageSent ? (
                        <div className="text-center py-6">
                            <div className="h-14 w-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Check className="h-7 w-7 text-green-600" />
                            </div>
                            <h4 className="font-bold text-gray-900 dark:text-white text-lg">{t("messageSentTitle")}</h4>
                            <p className="text-gray-500 dark:text-white/50 text-sm mt-2">{t("messageSentText")}</p>
                            <div className="flex items-center justify-center gap-3 mt-5">
                                <button onClick={() => { setIsContactModalOpen(false); setMessageSent(false); setMessageContent(""); }} className="px-5 py-2.5 border-2 border-gray-200 dark:border-white/10 rounded-xl font-bold text-sm text-gray-700 dark:text-white/70">{t("close")}</button>
                                <Link href="/profile/messages" className="px-5 py-2.5 bg-[#00BFA6] text-white rounded-xl font-bold text-sm">{t("viewMyMessages")}</Link>
                            </div>
                        </div>
                    ) : (
                        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                            <textarea
                                rows={4}
                                maxLength={5000}
                                placeholder={t("messagePlaceholder")}
                                value={messageContent}
                                onChange={(e) => setMessageContent(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 dark:border-white/10 focus:border-[#00BFA6] focus:ring-0 outline-none bg-white dark:bg-white/5 placeholder-gray-400 font-medium text-gray-900 dark:text-white transition-colors resize-none"
                            />
                            {messageError && <p className="text-red-500 text-xs">{messageError}</p>}
                            <Button
                                type="button"
                                disabled={!messageContent.trim() || messageSending}
                                className="w-full py-6 text-lg bg-[#00BFA6] hover:bg-[#00908A] text-white rounded-xl shadow-lg shadow-[#00BFA6]/20 mt-4 font-bold disabled:opacity-50"
                                onClick={sendMessage}
                            >
                                {messageSending ? t("sending") : t("send")}
                            </Button>
                        </form>
                    )}
                </div>
            </div>
        </div>
      )}

    {/* ── MODAL SIGNALEMENT ── */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => { setIsReportModalOpen(false); setReportSent(false); setReportReason(""); setReportError("") }}>
          <div className="bg-white dark:bg-white/5 rounded-3xl shadow-xl w-full max-w-md overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-white/10">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg flex items-center gap-2">
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-red-500 fill-current"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
                {t("reportProblem")}
              </h3>
              <button onClick={() => { setIsReportModalOpen(false); setReportSent(false); setReportReason(""); setReportError("") }} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 dark:text-white/40">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              {reportSent ? (
                <div className="text-center py-6">
                  <div className="h-14 w-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="h-7 w-7 text-green-600" />
                  </div>
                  <h4 className="font-bold text-gray-900 dark:text-white text-lg">{t("reportSentTitle")}</h4>
                  <p className="text-gray-500 dark:text-white/50 text-sm mt-2">{t("reportSentText")}</p>
                  <button onClick={() => { setIsReportModalOpen(false); setReportSent(false); setReportReason(""); setReportError("") }} className="mt-5 px-6 py-2.5 bg-[#00BFA6] text-white rounded-xl font-bold text-sm">{t("close")}</button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 dark:text-white/60">{t("reportWhy")}</p>
                  <div className="space-y-2">
                    {[t("reportReasonFraud"), t("reportReasonPrice"), t("reportReasonPhotos"), t("reportReasonSold"), t("reportReasonWrongInfo"), t("reportReasonOther")].map(r => (
                      <label key={r} className="flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-colors hover:border-gray-300" style={reportReason === r ? { borderColor: '#ef4444', backgroundColor: '#fef2f2' } : { borderColor: '#f3f4f6' }}>
                        <input type="radio" name="reportReason" value={r} checked={reportReason === r} onChange={() => setReportReason(r)} className="sr-only" />
                        <div className={`h-4 w-4 rounded-full border-2 shrink-0 flex items-center justify-center ${reportReason === r ? 'border-red-500 bg-red-500' : 'border-gray-300 dark:border-white/15'}`}>
                          {reportReason === r && <div className="h-1.5 w-1.5 bg-white dark:bg-white/5 rounded-full" />}
                        </div>
                        <span className={`text-sm font-medium ${reportReason === r ? 'text-red-600' : 'text-gray-700 dark:text-white/70'}`}>{r}</span>
                      </label>
                    ))}
                  </div>
                  {reportError && <p className="text-red-500 text-xs">{reportError}</p>}
                  <Button
                    disabled={!reportReason || reportSending}
                    className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold disabled:opacity-40"
                    onClick={sendReport}
                  >
                    {reportSending ? t("sending") : t("sendReport")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
