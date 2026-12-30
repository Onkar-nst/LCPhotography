import { useCallback, useRef } from "react";
import { useInView } from "motion/react";
import FocusPhoto, { setFocus } from "./FocusPhoto";
import { hue, hueFor } from "../lib/colors";
import { reel } from "../lib/featured";
import { clamp, ease, lerp, useScene } from "../lib/useScene";

const START = -0.55; // room for the title before the first photo opens
const END = reel.length - 1 + 0.5;

/** Hunts like a real autofocus: nearly there, slips, then locks. */
const autofocus = (t: number) => ease(t, -0.1, 0.08) * 0.85 - ease(t, 0.08, 0.14) * 0.4 + ease(t, 0.14, 0.24) * 0.55;

/**
 * One photograph at a time. Each opens from a small viewfinder frame on its subject,
 * fills the screen out of focus, then snaps sharp.
 */
export default function FocusReel() {
  const section = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const load = useInView(section, { once: true, margin: "1400px 0px 1400px 0px" });

  const draw = useCallback((p: number) => {
    if (!section.current || !title.current) return;
    const now = lerp(START, END, p);
    title.current.style.opacity = String(1 - ease(now, -0.25, 0));
    title.current.style.filter = `blur(${ease(now, -0.45, -0.1) * 16}px)`;

    section.current.querySelectorAll<HTMLElement>("[data-shot]").forEach((shot, i) => {
      const t = now - i; // 0: filling the screen, 0.24: sharp, 0.6: the next frame appears
      const visible = t > -0.45 && t < 1.05;
      shot.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;

      const [fx, fy] = reel[i].focus;
      const open = ease(t, -0.3, 0.02);
      const pop = ease(t, -0.45, -0.34); // the little frame appears first
      const w = 13 * pop;
      const h = 13 * pop * (innerWidth / innerHeight) * (innerWidth < 768 ? 1.2 : 0.75);
      const inset = [fy - h / 2, 100 - fx - w / 2, 100 - fy - h / 2, fx - w / 2].map((v) => `${Math.max(0, v) * (1 - open)}%`);
      const photo = shot.firstElementChild as HTMLElement;
      photo.style.clipPath = `inset(${inset.join(" ")})`;

      const last = i === reel.length - 1;
      const focus = autofocus(t) * (last ? 1 : 1 - ease(t, 0.58, 0.74));
      setFocus(photo, clamp(focus), 1.22 - 0.22 * clamp((t + 0.3) / 1.1), last ? 0 : ease(t, 0.6, 0.85) * 0.45);

      const locked = ease(t, 0.16, 0.24);
      const mark = shot.querySelector<HTMLElement>("[data-mark]")!;
      mark.style.opacity = String(ease(t, -0.05, 0.02) * (1 - ease(t, 0.36, 0.46)));
      mark.style.transform = `translate(-50%, -50%) scale(${2.1 - ease(t, -0.05, 0.1) - 0.1 * locked + ease(t, 0.08, 0.13) * (1 - locked) * 0.25})`;
      mark.style.color = locked > 0.5 ? hue[hueFor(reel[i].category)] : "#f7f3ee";

      const words = shot.querySelector<HTMLElement>("[data-words]")!;
      const shown = ease(t, 0.18, 0.3) * (last ? 1 : 1 - ease(t, 0.56, 0.68));
      words.style.opacity = String(shown);
      words.style.transform = `translateY(${(1 - ease(t, 0.18, 0.32)) * 60}px)`;
    });
  }, []);
  useScene(section, draw);

  return (
    <section ref={section} className="relative bg-ink text-paper" style={{ height: `${reel.length * 150 + 100}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <h2 ref={title} className="display absolute inset-0 grid place-items-center text-[24vw] sm:text-[18vw]">Look closer</h2>
        {reel.map((item) => (
          <figure key={item.file} data-shot className="invisible absolute inset-0">
            <FocusPhoto {...item} load={load} />
            <div data-mark className="absolute h-28 w-28 sm:h-36 sm:w-36" style={{ left: `${item.focus[0]}%`, top: `${item.focus[1]}%` }}>
              {["left-0 top-0 border-l-[3px] border-t-[3px]", "right-0 top-0 border-r-[3px] border-t-[3px]", "bottom-0 left-0 border-b-[3px] border-l-[3px]", "bottom-0 right-0 border-b-[3px] border-r-[3px]"].map((corner) => (
                <span key={corner} className={`absolute h-6 w-6 border-current transition-colors duration-150 ${corner}`} />
              ))}
            </div>
            <figcaption data-words className="gutter absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent pb-8 pt-32 opacity-0 sm:pb-10">
              <span className="px-3 py-1.5 text-sm font-semibold text-ink sm:text-base" style={{ background: hue[hueFor(item.category)] }}>{item.category}</span>
              <span className="display mt-4 block text-[17vw] sm:text-[10vw]">{item.title}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
