import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { deep, hue, hueFor } from "../lib/colors";
import { featured, useShrunk } from "../lib/featured";
import { ease, useScene } from "../lib/useScene";

const GAP = 0.46; // depth between photos
const NEAR = 0.32; // depth at which a photo has passed the camera
const FAR = 3.6;

// Scatter around the centre with the golden angle so neighbours never line up.
const spots = featured.map((_, i) => {
  const angle = i * 2.39996 + 0.6;
  return { x: Math.cos(angle) * 0.3, y: Math.sin(angle) * 0.27 };
});

function Photo({ file, load }: { file: string; load: boolean }) {
  const src = useShrunk(file, load);
  // Laid out at its largest and only ever scaled down, so it stays sharp up close.
  return (
    <div data-fly className="invisible absolute left-1/2 top-1/2 aspect-[3/4] w-[130vw] bg-paper/10 will-change-transform md:w-[52vw]">
      {src && <img src={src} alt="" className="h-full w-full object-cover" />}
    </div>
  );
}

/** Photographs rush out of the dark past the name of what they show. */
export default function FlyThrough() {
  const section = useRef<HTMLElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, toX: 0, toY: 0 });
  const [word, setWord] = useState(featured[0].word);
  const load = useInView(section, { once: true, margin: "1200px 0px 1200px 0px" });
  const still = useReducedMotion();

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      pointer.current.toX = e.clientX / innerWidth - 0.5;
      pointer.current.toY = e.clientY / innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const draw = useCallback((p: number) => {
    if (!field.current) return;
    const look = pointer.current;
    look.x += (look.toX - look.x) * 0.07;
    look.y += (look.toY - look.y) * 0.07;

    const camera = p * (featured.length * GAP + 0.2);
    let closest = 0;
    let best = Infinity;
    field.current.querySelectorAll<HTMLElement>("[data-fly]").forEach((el, i) => {
      const depth = 1.1 + i * GAP - camera;
      if (Math.abs(depth - 0.95) < best) {
        best = Math.abs(depth - 0.95);
        closest = i;
      }
      if (depth < NEAR || depth > FAR) {
        el.style.visibility = "hidden";
        return;
      }
      const x = (spots[i].x * innerWidth) / depth - (look.x * 120) / depth;
      const y = (spots[i].y * innerHeight) / depth - (look.y * 90) / depth;
      el.style.visibility = "visible";
      el.style.zIndex = String(Math.round(200 - depth * 50)); // the word sits at 150 = depth 1
      el.style.opacity = String((1 - ease(depth, 2.2, FAR)) * ease(depth, NEAR, NEAR + 0.16));
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${NEAR / depth})`;
    });
    setWord(featured[closest].word);
  }, []);

  useScene(section, draw);

  if (still) return null;

  return (
    <section ref={section} className="relative h-[560vh] bg-ink text-paper">
      <div ref={field} className="sticky top-0 isolate h-screen overflow-hidden transition-colors duration-700" style={{ backgroundColor: deep[hueFor(word)] }}>
        {featured.map(({ file }) => <Photo key={file} file={file} load={load} />)}
        <div className="pointer-events-none absolute inset-0 z-[150] grid place-items-center overflow-hidden">
          <AnimatePresence initial={false}>
            <motion.p
              key={word}
              className="display col-start-1 row-start-1 text-[24vw] sm:text-[17vw]"
              style={{ color: hue[hueFor(word)] }}
              initial={{ y: "70%", opacity: 0, fontStretch: "125%" }}
              animate={{ y: "0%", opacity: 1, fontStretch: "75%" }}
              exit={{ y: "-70%", opacity: 0, fontStretch: "125%" }}
              transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {word}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
