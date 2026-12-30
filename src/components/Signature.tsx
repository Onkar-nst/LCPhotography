import { motion } from "motion/react";
import { hue } from "../lib/colors";

const strokes = [
  "M328 66 L305 108 C240 215 165 330 92 432 C150 395 262 374 297 398",
  "M383 296 C400 245 405 193 363 193 C300 193 215 300 180 400 C150 480 145 560 200 560 C260 560 330 470 391 400",
];

/** The LC mark as strokes, so it can take any colour and be drawn like handwriting. */
export default function Signature({ className, draw = false }: { className?: string; draw?: boolean }) {
  return (
    <svg viewBox="70 45 350 535" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {strokes.map((d, i) => (
        <motion.path
          key={d}
          d={d}
          stroke={draw ? [hue.red, hue.gold][i] : undefined}
          strokeWidth={draw ? 7 : 18}
          initial={draw ? { pathLength: 0, opacity: 0 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{
            pathLength: { duration: 0.65, delay: i * 0.55, ease: "easeInOut" },
            opacity: { duration: 0.01, delay: i * 0.55 },
          }}
        />
      ))}
    </svg>
  );
}
