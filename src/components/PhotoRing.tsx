import { useCallback, useEffect, useRef } from "react";
import { interpolate, useInView, useReducedMotion } from "motion/react";
import Shot from "./Shot";
import { deep } from "../lib/colors";
import { ringFiles } from "../lib/featured";
import { useScene } from "../lib/useScene";

const STEP = 360 / ringFiles.length;
const background = interpolate([0, 0.33, 0.66, 1], [deep.teal, deep.gold, deep.pink, deep.red]);

/** Photographs orbiting the words. Scroll turns the ring; dragging spins it. */
export default function PhotoRing() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const spin = useRef({ angle: 0, speed: 0, held: false, lastX: 0 });
  const load = useInView(section, { once: true, margin: "1200px 0px 1200px 0px" });
  const still = useReducedMotion();

  useEffect(() => {
    const el = stage.current!;
    const s = spin.current;
    const down = (e: PointerEvent) => {
      s.held = true;
      s.lastX = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (!s.held) return;
      s.speed = (e.clientX - s.lastX) * 0.22;
      s.angle += s.speed;
      s.lastX = e.clientX;
    };
    const up = () => (s.held = false);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  const draw = useCallback((p: number) => {
    const s = spin.current;
    if (!ring.current || !stage.current) return;
    if (!s.held) {
      s.speed *= 0.95;
      s.angle += s.speed + (still ? 0 : 0.06);
    }
    ring.current.style.transform = `rotateX(${-27 + p * 7}deg) rotateZ(${7 - p * 14}deg) rotateY(${s.angle - p * 400}deg)`;
    stage.current.style.backgroundColor = background(p);
  }, [still]);

  useScene(section, draw);

  return (
    <section ref={section} className="relative h-[320vh]">
      <div ref={stage} className="sticky top-0 h-screen cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing" style={{ backgroundColor: deep.teal, perspective: "1200px" }}>
        <div className="absolute inset-0 grid place-items-center [transform-style:preserve-3d]">
          <h2 className="display col-start-1 row-start-1 text-center text-[14vw] text-paper sm:text-[8.5vw]">
            Capturing moments,<br />creating memories
          </h2>
          <div ref={ring} className="relative col-start-1 row-start-1 aspect-[3/4] w-[30vw] [--r:82vw] [transform-style:preserve-3d] sm:w-[13.5vw] sm:[--r:33vw]">
            {ringFiles.map((file, i) => (
              <div key={file} className="absolute inset-0 overflow-hidden bg-paper/10" style={{ transform: `rotateY(${i * STEP}deg) translateZ(var(--r))` }}>
                <Shot file={file} load={load} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
