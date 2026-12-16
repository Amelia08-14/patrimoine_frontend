"use client";

import { Check, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { FitText } from "@/components/FitText";

/**
 * Case compacte d'envoi d'un document (registre de commerce, agrément, logo, NIF...) pour les
 * formulaires du profil professionnel. Plusieurs cases tiennent sur une même ligne, y compris sur
 * mobile (3 par ligne) : le libellé et le nom du fichier restent sur une ligne et défilent s'ils
 * sont trop longs, sans déformer la case (retour client du 16/12/2026).
 */
export function UploadTile({
  label,
  done,
  status,
  input,
}: {
  label: React.ReactNode;
  /** Un fichier est choisi ou déjà enregistré */
  done: boolean;
  /** Texte sous le libellé : « Importer », nom du fichier, « Document existant »... */
  status: React.ReactNode;
  /** Propriétés du <input type="file"> (register(...) de react-hook-form, ou name/onChange). */
  input: React.InputHTMLAttributes<HTMLInputElement> & { ref?: React.Ref<HTMLInputElement> };
}) {
  return (
    <label
      className={cn(
        "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-2.5 text-center cursor-pointer transition-all min-h-[84px]",
        done
          ? "bg-[#E6F8F6] border-[#00BFA6] text-[#003B4A]"
          : "bg-gray-50 dark:bg-white/5 border-dashed border-gray-300 dark:border-white/15 hover:border-[#00BFA6] text-gray-600 dark:text-white/70"
      )}
    >
      <span
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
          done ? "bg-[#00BFA6] text-white" : "bg-white dark:bg-white/10 text-[#00908A] border border-gray-200 dark:border-white/10"
        )}
      >
        {done ? <Check className="h-4 w-4" /> : <Upload className="h-3.5 w-3.5" />}
      </span>
      <FitText className="w-full text-[11px] sm:text-xs font-bold leading-tight">{label}</FitText>
      <FitText className={cn("w-full text-[10px] sm:text-[11px] leading-tight", done ? "text-[#00908A] font-semibold" : "text-gray-400 dark:text-white/50")}>
        {status}
      </FitText>
      <input type="file" className="hidden" {...input} />
    </label>
  );
}
