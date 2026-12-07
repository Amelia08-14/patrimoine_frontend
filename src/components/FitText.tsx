"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Texte « dynamique » des bulles, pastilles et libellés étroits : le texte reste toujours sur UNE
 * ligne et, s'il dépasse vraiment sa place (mesuré, ResizeObserver), il défile jusqu'au bout puis
 * revient — même animation que `ScrollingTitle` (`animate-marquee-title`). Retours client du
 * 08/11/2026 (mobile) puis du 07/12/2026 (toutes tailles d'écran : plus de retour à la ligne).
 * Accepte du JSX (ex. libellé + astérisque « obligatoire »). Le parent flex doit avoir `min-w-0`
 * pour pouvoir rétrécir sous la largeur du texte.
 */
export function FitText({ children, className }: { children: React.ReactNode; className?: string }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner) return;
    const measure = () => {
      const diff = inner.scrollWidth - box.clientWidth;
      if (diff <= 2) { setDistance(0); return; }
      // En arabe le texte déborde à gauche : on défile vers la droite.
      const rtl = getComputedStyle(box).direction === "rtl";
      setDistance(rtl ? -diff : diff);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  return (
    <span ref={boxRef} className={cn("block min-w-0 overflow-hidden", className)}>
      <span
        ref={innerRef}
        className={cn("inline-block whitespace-nowrap", distance !== 0 && "animate-marquee-title")}
        style={distance !== 0 ? ({ "--scroll-distance": `${distance}px` } as React.CSSProperties) : undefined}
      >
        {children}
      </span>
    </span>
  );
}
