import { useRef } from "react";
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import Shot from "./Shot";
import { hue, type Hue } from "../lib/colors";

type Band = { words: string[]; files: string[]; colour: Hue; tilt: number; direction: 1 | -1 };

const COPIES = 4;

function Ribbon({ words, files, colour, tilt, direction, load }: Band & { load: boolean }) {
  const travel = useMotionValue(0);
  const x = useTransform(travel, (v) => `${v}%`);
  const { scrollY } = useScroll();
  const speed = useSpring(useVelocity(scrollY), { stiffness: 200, damping: 40 });
  const still = useReducedMotion();

  useAnimationFrame((_, delta) => {
    if (still || !load) return;
    // Drifts by itself, and rushes (or reverses) with the scroll.
    const step = direction * (1.6 + speed.get() / 160) * (Math.min(delta, 50) / 1000);
    const loop = 100 / COPIES;
    travel.set((((travel.get() - step) % loop) - loop) % loop);
  });

  return (
    <div className="absolute left-1/2 top-1/2 w-[120vw]" style={{ transform: `translate(-50%, -50%) rotate(${tilt}deg)`, background: hue[colour] }}>
      <motion.div className="flex w-max items-center py-3 text-ink sm:py-4" style={{ x }}>
        {Array.from({ length: COPIES }, (_, copy) => (
          <div key={copy} aria-hidden={copy > 0} className="flex shrink-0 items-center">
            {words.map((word, i) => (
              <span key={word} className="flex items-center">
                <span className="display whitespace-nowrap px-[2.5vw] text-[15vw] sm:text-[9vw]">{word}</span>
                <span className="block h-[15vw] w-[24vw] overflow-hidden rounded-full sm:h-[8vw] sm:w-[15vw]"><Shot file={files[i % files.length]} load={load} /></span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/** Two bands of colour crossing the screen, carrying words and photographs. */
export default function Ribbons({ bands }: { bands: [Band, Band] }) {
  const ref = useRef<HTMLElement>(null);
  const load = useInView(ref, { margin: "600px 0px 600px 0px" });
  return (
    <section ref={ref} className="relative h-[60vw] overflow-hidden bg-ink sm:h-[36vw]">
      {bands.map((band) => <Ribbon key={band.colour} {...band} load={load} />)}
    </section>
  );
}
