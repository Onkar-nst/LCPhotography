import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { hue, type Hue } from "../lib/colors";

function Word({ children, progress, range, accent }: { children: string; progress: MotionValue<number>; range: [number, number]; accent?: Hue }) {
  const opacity = useTransform(progress, range, [0.25, 1]);
  const fontStretch = useTransform(progress, range, ["75%", accent ? "118%" : "100%"]);
  return <motion.span style={{ opacity, fontStretch, color: accent && hue[accent] }}>{children} </motion.span>;
}

/** Text that lights up word by word as it moves up the screen; accented words flare into colour. */
export default function ScrollWords({ text, accents = {}, className }: { text: string; accents?: Record<string, Hue>; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");
  return (
    <p ref={ref} className={`relative ${className ?? ""}`}>
      {words.map((word, i) => (
        <Word key={i} accent={accents[word.replace(/[^\w]/g, "")]} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 3) / words.length)]}>
          {word}
        </Word>
      ))}
    </p>
  );
}
