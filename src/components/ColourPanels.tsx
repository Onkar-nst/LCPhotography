import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import Shot from "./Shot";
import { hue, type Hue } from "../lib/colors";
import { colourFiles } from "../lib/featured";

const panels: { colour: Hue; name: string; alt: string }[] = [
  { colour: "red", name: "Lantern red", alt: "Red paper lanterns strung between buildings" },
  { colour: "gold", name: "Temple gold", alt: "A golden Buddha statue against a white sky" },
  { colour: "teal", name: "Evening teal", alt: "A pagoda framed by pines after sunset" },
  { colour: "pink", name: "Petal pink", alt: "Close-up of a pink rose" },
  { colour: "leaf", name: "Leaf green", alt: "A curling green shoot in the grass" },
];

/** Slabs of colour; the open one shows the photograph the colour came from. */
export default function ColourPanels() {
  const [open, setOpen] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const load = useInView(ref, { once: true, margin: "900px 0px 900px 0px" });
  const seen = useInView(ref, { once: true, margin: "0px 0px -25% 0px" });

  return (
    <section className="overflow-hidden bg-ink py-24 text-paper sm:py-32">
      <h2 className="display gutter mb-12 text-[15vw] sm:mb-16 sm:text-[11vw]">Every colour, found</h2>
      <div ref={ref} className="flex h-[120vw] max-h-[88vh] min-h-[30rem] flex-col md:h-[76vh] md:flex-row">
        {panels.map(({ colour, name, alt }, i) => {
          const active = open === i;
          return (
            <motion.button
              key={colour}
              type="button"
              aria-expanded={active}
              onClick={() => setOpen(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}
              onFocus={() => setOpen(i)}
              className="relative min-h-0 min-w-0 basis-0 overflow-hidden text-left text-ink outline-offset-[-6px]"
              style={{ background: hue[colour] }}
              initial={{ y: "60%", opacity: 0, flexGrow: 1 }}
              animate={{ y: seen ? "0%" : "60%", opacity: seen ? 1 : 0, flexGrow: active ? 5 : 1 }}
              transition={{
                flexGrow: { type: "spring", stiffness: 170, damping: 24 },
                default: { duration: 0.8, delay: i * 0.08, ease: [0.2, 0.8, 0.2, 1] },
              }}
            >
              <span className="absolute inset-0 transition-[clip-path] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]" style={{ clipPath: `circle(${active ? 120 : 0}% at 50% 50%)` }}>
                <Shot file={colourFiles[colour]} load={load} alt={alt} />
              </span>
              <span
                className={`display absolute bottom-0 left-0 whitespace-nowrap px-4 py-3 transition-[font-size] duration-500 md:px-6 md:py-5 ${active ? "text-[11vw] md:text-[5vw]" : "text-[6vw] md:text-[2.4vw] md:[writing-mode:vertical-rl]"}`}
                style={{ background: hue[colour] }}
              >
                {name}
              </span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
