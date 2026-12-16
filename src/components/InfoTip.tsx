"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Pastille « i » avec bulle d'explication, utilisable au doigt (retour client du 16/12/2026 : les
 * bulles au survol ne s'ouvraient pas sur mobile). Survol sur ordinateur, toucher sur mobile (un
 * second toucher, un toucher ailleurs ou le défilement la referme). La bulle est rendue dans un
 * portail en position fixe et recalée dans l'écran : jamais coupée ni source de défilement horizontal.
 * Placée dans un <label>, le toucher sur le « i » ne coche pas l'option.
 */
export function InfoTip({ text, className, iconClassName, variant = "icon" }: { text: React.ReactNode; className?: string; iconClassName?: string; variant?: "icon" | "letter" }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; up: boolean; arrow: number } | null>(null);
  const visible = open || hover;

  useLayoutEffect(() => {
    if (!visible || !btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    const width = Math.min(256, window.innerWidth - 16);
    const center = r.left + r.width / 2;
    const left = Math.max(8, Math.min(center - width / 2, window.innerWidth - width - 8));
    const up = r.top > 140;
    setPos({ left, top: up ? r.top - 8 : r.bottom + 8, up, arrow: center - left });
  }, [visible]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (btnRef.current && btnRef.current.contains(e.target as Node)) return;
      setOpen(false);
    };
    const closeNow = () => setOpen(false);
    document.addEventListener("pointerdown", close);
    window.addEventListener("scroll", closeNow, true);
    window.addEventListener("resize", closeNow);
    return () => {
      document.removeEventListener("pointerdown", close);
      window.removeEventListener("scroll", closeNow, true);
      window.removeEventListener("resize", closeNow);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label="Plus d'informations"
        aria-expanded={visible}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen((o) => !o); }}
        onMouseEnter={(e) => { if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType === "touch") return; setHover(true); }}
        onMouseLeave={() => setHover(false)}
        className={cn(
          "shrink-0 inline-flex items-center justify-center rounded-full text-gray-400 hover:text-[#00BFA6] transition-colors",
          variant === "letter" ? "w-5 h-5 border border-gray-300 text-gray-600 text-xs font-bold" : "h-5 w-5",
          visible && "text-[#00BFA6] border-[#00BFA6]",
          className
        )}
      >
        {variant === "letter" ? "i" : <Info className={cn("h-4 w-4", iconClassName)} />}
      </button>
      {visible && pos && typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            style={{ left: pos.left, top: pos.top, width: Math.min(256, window.innerWidth - 16), transform: pos.up ? "translateY(-100%)" : undefined }}
            className="fixed z-[400] rounded-lg bg-gray-900 p-3 text-xs font-normal leading-relaxed text-white text-center shadow-xl pointer-events-none whitespace-normal"
          >
            {text}
            <span
              className={cn("absolute h-0 w-0 border-[6px] border-transparent", pos.up ? "top-full border-t-gray-900" : "bottom-full border-b-gray-900")}
              style={{ left: pos.arrow - 6 }}
            />
          </div>,
          document.body
        )}
    </>
  );
}
