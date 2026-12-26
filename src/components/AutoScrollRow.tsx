"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Ligne de cartes défilante (« Explorer par type de bien » de l'accueil, motifs de « Nous contacter »).
 * Sous lg : UNE ligne (retour client du 08/11/2026), avec deux petites flèches et un défilement
 * automatique d'une carte toutes les 3,5 s qui repart au début en fin de ligne. Pause au survol, au
 * toucher (8 s), onglet masqué ou `prefers-reduced-motion`. Dès lg : grille, les flèches disparaissent
 * et rien ne défile — le nombre de colonnes (`lg:grid-cols-*`) est donné par `rowClassName`, comme les
 * marges négatives qui laissent les cartes défiler jusqu'au bord de l'écran.
 */
export function AutoScrollRow({ title, titleClassName, headerClassName, rowClassName, prevLabel, nextLabel, children }: {
  title: string;
  titleClassName?: string;
  headerClassName?: string;
  rowClassName?: string;
  prevLabel: string;
  nextLabel: string;
  children: React.ReactNode;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedUntil = useRef(0);
  const hovered = useRef(false);
  const reduceMotion = useReducedMotion();

  const step = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const amount = (card?.offsetWidth || el.clientWidth / 2) + 12;
    const rtl = getComputedStyle(el).direction === "rtl";
    const atEnd = Math.abs(el.scrollLeft) + el.clientWidth >= el.scrollWidth - 4;
    const atStart = Math.abs(el.scrollLeft) <= 4;
    if (dir === 1 && atEnd) { el.scrollTo({ left: 0, behavior: "smooth" }); return; }
    if (dir === -1 && atStart) { el.scrollTo({ left: (rtl ? -1 : 1) * el.scrollWidth, behavior: "smooth" }); return; }
    el.scrollBy({ left: dir * amount * (rtl ? -1 : 1), behavior: "smooth" });
  };
  const nudge = (dir: 1 | -1) => { pausedUntil.current = Date.now() + 8000; step(dir); };

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => {
      const el = scrollerRef.current;
      if (!el || document.hidden || hovered.current || Date.now() < pausedUntil.current) return;
      if (el.scrollWidth <= el.clientWidth + 4) return; // grille lg : rien à faire défiler
      step(1);
    }, 3500);
    return () => clearInterval(id);
  }, [reduceMotion]);

  const arrow = "h-7 w-7 rounded-full border border-gray-200 dark:border-white/15 bg-white dark:bg-white/5 flex items-center justify-center text-gray-500 dark:text-white/60 hover:text-[#00BFA6] hover:border-[#00BFA6] transition-colors";
  return (
    <>
      <div className={cn("flex items-center justify-between gap-3 mb-4", headerClassName)}>
        <h2 className={titleClassName}>{title}</h2>
        <div className="flex shrink-0 gap-1.5 lg:hidden">
          <button type="button" onClick={() => nudge(-1)} aria-label={prevLabel} className={arrow}>
            <ChevronLeft className="h-4 w-4 rtl:rotate-180" />
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label={nextLabel} className={arrow}>
            <ChevronRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>
      </div>
      <div
        ref={scrollerRef}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") hovered.current = true; }}
        onPointerLeave={() => { hovered.current = false; }}
        onTouchStart={() => { pausedUntil.current = Date.now() + 8000; }}
        className={cn("flex gap-3 overflow-x-auto snap-x snap-mandatory hide-scrollbar pt-1 pb-2 lg:grid lg:overflow-visible lg:py-0", rowClassName)}
      >
        {children}
      </div>
    </>
  );
}
