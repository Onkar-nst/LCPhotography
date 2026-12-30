import { motion } from "motion/react";
import Shot from "./Shot";
import { hue, type Hue } from "../lib/colors";
import { clamp, lerp } from "../lib/useScene";

/** The dark tabletop: plain colour plus a fine grain so the prints have something to sit on. */
export const tabletop: React.CSSProperties = {
  backgroundColor: "#171022",
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.07 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>'
  )}")`,
};

let top = 10;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Lets a mouse pick something up and move it. Touch is left alone so swiping still scrolls. */
export function Loose({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      drag={mouse}
      dragMomentum={false}
      onPointerDown={(e) => {
        // Raise the whole dropped item, not just this layer, so it passes over its neighbours.
        if (mouse) e.currentTarget.parentElement!.style.zIndex = String(++top);
      }}
      whileHover={mouse ? { scale: 1.03 } : undefined}
      whileDrag={{ scale: 1.08, rotate: 2 }}
      className={`relative ${mouse ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}

const paperShadow = "shadow-[0_2px_4px_rgb(0_0_0/0.5),0_22px_45px_rgb(0_0_0/0.5)]";

export function Print({ file, alt = "", load, tape }: { file: string; alt?: string; load: boolean; tape?: Hue }) {
  return (
    <div className={`bg-paper p-[4%] ${paperShadow}`}>
      <div className="aspect-[3/4] overflow-hidden bg-ink/20"><Shot file={file} load={load} alt={alt} /></div>
      {tape && <Tape colour={tape} />}
    </div>
  );
}

export function Tape({ colour }: { colour: Hue }) {
  return <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-3 opacity-85" style={{ background: hue[colour] }} />;
}

export function Note({ colour, title, children, className = "" }: { colour: Hue; title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-6 text-ink sm:p-9 ${paperShadow} ${className}`} style={{ background: hue[colour] }}>
      <h2 className="display text-[11vw] sm:text-[4.6vw]">{title}</h2>
      <p className="mt-4 text-[0.95rem] font-medium leading-snug sm:mt-5 sm:text-lg xl:text-xl">{children}</p>
    </div>
  );
}

/** Drops something onto the table: t 0 is in the air, 1 is landed with a small settle. */
export function drop(el: HTMLElement, t: number, tilt: number) {
  const d = clamp(t);
  const fall = Math.min(1, d / 0.72) ** 2;
  const settle = clamp((d - 0.72) / 0.28);
  const scale = d < 0.72 ? lerp(1.9, 0.965, fall) : lerp(0.965, 1, settle);
  el.style.visibility = d > 0 ? "visible" : "hidden";
  el.style.opacity = String(clamp(d * 12));
  el.style.transform = `translate(-50%, -50%) translateY(${(1 - fall) * -16}vh) rotate(${tilt + (1 - fall) * (tilt > 0 ? 28 : -28)}deg) scale(${scale})`;
}
