import { useCallback, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { interpolate } from "motion/react";
import lucia from "../assets/lucia-cutout.webp";
import sky from "../assets/lucia-sky.jpg";
import { ease, useScene } from "../lib/useScene";

const NAME = ["Lucia", "Calderini"];
/** The sky changes light as you scroll. Kept deep enough for the white name to stay readable. */
const light = interpolate([0, 0.45, 0.9], ["#0b7f7b", "#6a2a94", "#c0245f"]);

/**
 * The portrait in three layers: her sky, her name, then Lucia in front of it.
 * Each moves by a different amount with the pointer and the scroll, which gives the depth.
 */
export default function Banner() {
  const section = useRef<HTMLElement>(null);
  const back = useRef<HTMLImageElement>(null);
  const tint = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const look = useRef({ x: 0, y: 0, toX: 0, toY: 0 });

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      look.current.toX = e.clientX / innerWidth - 0.5;
      look.current.toY = e.clientY / innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const draw = useCallback((p: number) => {
    if (!back.current || !tint.current || !name.current || !front.current || !foot.current) return;
    const l = look.current;
    l.x += (l.toX - l.x) * 0.06;
    l.y += (l.toY - l.y) * 0.06;
    const go = ease(p, 0, 1);

    back.current.style.transform = `translate(${l.x * 24}px, ${l.y * 18}px) scale(${1.08 + go * 0.12})`;
    tint.current.style.backgroundColor = light(p);
    name.current.style.transform = `translate(${l.x * -22}px, ${l.y * -14 + go * innerHeight * 0.34}px)`;
    name.current.style.letterSpacing = `${-0.02 + go * 0.05}em`;
    front.current.style.transform = `translate(${l.x * -64}px, ${l.y * -30 + 16}px) scale(${1.02 + go * 0.3})`;
    foot.current.style.opacity = String(1 - ease(p, 0.35, 0.7));
  }, []);
  useScene(section, draw);

  return (
    <section ref={section} className="relative h-[210vh] bg-ink">
      <h1 className="sr-only">Lucia Calderini, photographer based in Italy</h1>
      <div className="sticky top-0 isolate h-screen overflow-hidden bg-ink">
        <img ref={back} src={sky} alt="" className="absolute inset-0 h-full w-full object-cover object-top will-change-transform" />
        <div ref={tint} className="absolute inset-0 mix-blend-multiply" style={{ backgroundColor: "#0b7f7b" }} />

        <div ref={name} aria-hidden="true" className="display absolute inset-x-0 top-24 flex select-none flex-col items-center whitespace-nowrap text-[31vw] text-paper will-change-transform sm:top-[11vh] sm:flex-row sm:justify-center sm:gap-[0.2em] sm:text-[min(18.8vw,42vh)]" style={{ lineHeight: 0.84 }}>
          {NAME.map((word, w) => (
            <span key={word}>
              {[...word].map((letter, i) => (
                <span key={i} className="rise inline-block" style={{ animationDelay: `calc(var(--iris-delay, 0s) + ${0.35 + (w * 5 + i) * 0.045}s)` }}>{letter}</span>
              ))}
            </span>
          ))}
        </div>

        <div ref={front} className="absolute inset-0 flex origin-bottom items-end justify-center will-change-transform">
          <img src={lucia} alt="Lucia Calderini in a red top, looking up at the sky" className="aspect-[2000/1657] h-[91vh] w-auto max-w-none shrink-0 sm:h-[98vh]" draggable={false} />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink to-transparent" />
        <div ref={foot} className="gutter absolute inset-x-0 bottom-8 flex flex-col items-start justify-between gap-5 text-paper sm:bottom-10 sm:flex-row sm:items-end">
          <p className="display text-[9vw] sm:text-[3.4vw]">Photographer,<br />based in Italy</p>
          <Link to="/#portfolio" className="btn bg-paper text-ink hover:bg-gold">View Portfolio</Link>
        </div>
      </div>
    </section>
  );
}
