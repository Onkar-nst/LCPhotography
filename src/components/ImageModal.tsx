import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { lockScroll, unlockScroll } from "../lib/scroll";
import { hue, hueFor } from "../lib/colors";
import { altFor } from "./PortfolioSection";
import type { Photo } from "../lib/photos";

type Props = {
  photos: Photo[];
  start: number;
  /** Where the click landed: the viewer opens and closes like an iris from here. */
  origin: { x: number; y: number };
  onClose: () => void;
};

const control = "grid h-12 w-12 place-items-center rounded-full bg-paper text-ink transition-colors hover:bg-gold";

export default function ImageModal({ photos, start, origin, onClose }: Props) {
  const [[index, direction], setView] = useState<[number, number]>([start, 0]);
  const dialog = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const photo = photos[index];
  const at = `${origin.x}px ${origin.y}px`;

  const step = useCallback(
    (by: number) => setView(([i]) => [(i + by + photos.length) % photos.length, by]),
    [photos.length]
  );

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    dialog.current?.focus();
    lockScroll();
    return () => {
      unlockScroll();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "Tab") {
        // Keep focus inside the viewer.
        const items = [...dialog.current!.querySelectorAll<HTMLElement>("button")];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === items[0] || active === dialog.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          items[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, step]);

  useEffect(() => {
    strip.current?.children[index]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index]);

  return createPortal(
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Photograph viewer"
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex flex-col bg-ink text-paper outline-none"
      initial={{ clipPath: `circle(0px at ${at})` }}
      animate={{ clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${at})` }}
      exit={{ clipPath: `circle(0px at ${at})` }}
      transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
    >
      <div className="flex items-center justify-between p-4 sm:p-6">
        <p className="text-base font-medium tabular-nums" aria-live="polite">
          {photo.category && <span className="mr-3 font-bold" style={{ color: hue[hueFor(photo.category)] }}>{photo.category}</span>}
          {index + 1} / {photos.length}
        </p>
        <button type="button" onClick={onClose} className={control} aria-label="Close"><X size={22} /></button>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.img
            key={photo.id}
            src={photo.url}
            alt={altFor(photo)}
            custom={direction}
            variants={{
              enter: (d: number) => ({ x: `${d * 60}%`, opacity: 0, scale: 0.85 }),
              centre: { x: 0, opacity: 1, scale: 1 },
              leave: (d: number) => ({ x: `${d * -60}%`, opacity: 0, scale: 0.85 }),
            }}
            initial="enter"
            animate="centre"
            exit="leave"
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.5}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 80) step(info.offset.x < 0 ? 1 : -1);
            }}
            className="absolute inset-0 m-auto max-h-full max-w-full cursor-grab object-contain active:cursor-grabbing sm:max-w-[calc(100%-10rem)]"
          />
        </AnimatePresence>
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} className={`${control} absolute left-6 top-1/2 -translate-y-1/2 max-sm:hidden`} aria-label="Previous photograph"><ChevronLeft /></button>
            <button type="button" onClick={() => step(1)} className={`${control} absolute right-6 top-1/2 -translate-y-1/2 max-sm:hidden`} aria-label="Next photograph"><ChevronRight /></button>
          </>
        )}
      </div>

      <div ref={strip} data-lenis-prevent className="no-scrollbar flex gap-2 overflow-x-auto p-4 sm:p-6">
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setView([i, i > index ? 1 : -1])}
            aria-label={`Photograph ${i + 1}`}
            aria-current={i === index}
            className={`h-14 shrink-0 overflow-hidden transition-[width,opacity] duration-300 ${i === index ? "w-24 opacity-100" : "w-10 opacity-50 hover:opacity-100"}`}
          >
            <img src={p.url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </motion.div>,
    document.body
  );
}
