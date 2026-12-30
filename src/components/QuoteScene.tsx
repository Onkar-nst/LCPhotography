import { useCallback, useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { hue } from "../lib/colors";
import { useShrunk } from "../lib/featured";
import { ease, useScene } from "../lib/useScene";

const INK = "#0d0a12";
const PAPER = "#f7f4ee";

type Beat = { before: string; word: string; after?: string; file: string; bg: string; dark?: boolean; veil?: number };

/** The quote in six beats. Read in order, before + word + after is the full text. */
const beats: Beat[] = [
  { before: "In a tiny moment of", word: "peace,", file: "DSC_22b.jpg", bg: hue.teal },
  { before: "I found that", word: "bliss", after: "can be brought to you", file: "DSC_7236.jpg", bg: hue.gold },
  { before: "by", word: "places", file: "DSC_9225 (2).jpg", bg: hue.leaf },
  { before: "and", word: "people.", file: "DSC_8332.jpg", veil: 0.32, bg: hue.pink },
  { before: "To capture that bliss is the commitment I honor behind the lens, in order to hand over a piece of", word: "soul", file: "DSC_9351.jpg", veil: 0.45, bg: hue.red },
  { before: "together with the", word: "light", after: "captured in a still frame.", file: "DSC_7713.jpg", bg: INK, dark: true },
];
const quote = beats.map((b) => [b.before, b.word, b.after].filter(Boolean).join(" ")).join(" ");

function Panel({ beat, load }: { beat: Beat; load: boolean }) {
  const src = useShrunk(beat.file, load, 1400);
  // Letters stay readable on any photo: darkened on the bright panels, lifted on the dark one.
  const veil = beat.dark ? "rgb(255 220 170 / 0.28)" : `rgb(13 10 18 / ${beat.veil ?? 0.12})`;
  return (
    <div data-panel className="absolute inset-0 overflow-hidden" style={{ backgroundColor: beat.bg, color: beat.dark ? PAPER : INK }}>
      <div data-body className="gutter flex h-full flex-col justify-center pt-16 will-change-transform">
        <p className={`display ${beat.before.length > 60 ? "max-w-[24ch] text-[8.5vw] sm:max-w-[38ch] sm:text-[min(4.2vw,8vh)]" : "text-[10vw] sm:text-[min(5.4vw,10vh)]"}`}>{beat.before}</p>
        <div
          data-word
          className="display w-max sm:[font-stretch:125%] sm:[letter-spacing:-0.04em] whitespace-nowrap bg-clip-text pb-[0.06em] pr-[0.05em]"
          style={{
            fontSize: "30vw",
            lineHeight: 1.08,
            color: src ? "transparent" : "inherit",
            backgroundImage: src && `linear-gradient(${veil}, ${veil}), url("${src}")`,
            backgroundSize: "auto, cover",
            backgroundPosition: "0 0, 50% 50%",
          }}
        >
          {beat.word}
        </div>
        {beat.after && <p className="display self-end text-right text-[10vw] sm:text-[min(5.4vw,10vh)]">{beat.after}</p>}
      </div>
    </div>
  );
}

/** Lucia's words, one beat per screen: each panel opens like a shutter, with a photo inside its big word. */
export default function QuoteScene() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const load = useInView(section, { once: true, margin: "1200px 0px 1200px 0px" });
  const still = useReducedMotion();

  // Make every big word as wide as the screen allows.
  useEffect(() => {
    const fit = () => {
      stage.current?.querySelectorAll<HTMLElement>("[data-word]").forEach((word) => {
        const room = word.parentElement!.clientWidth - 2 * parseFloat(getComputedStyle(word.parentElement!).paddingLeft);
        const size = parseFloat(getComputedStyle(word).fontSize);
        word.style.fontSize = `${Math.min((size * room) / word.offsetWidth, innerHeight * (word.nextElementSibling ? 0.54 : 0.64))}px`;
      });
    };
    fit();
    document.fonts.addEventListener("loadingdone", fit);
    window.addEventListener("resize", fit);
    return () => {
      document.fonts.removeEventListener("loadingdone", fit);
      window.removeEventListener("resize", fit);
    };
  }, [still]);

  const draw = useCallback((p: number) => {
    const panels = stage.current?.querySelectorAll<HTMLElement>("[data-panel]");
    if (!panels) return;
    const at = p * (beats.length - 0.6);
    panels.forEach((panel, i) => {
      const open = i === 0 ? 1 : ease(at, i - 0.45, i);
      const covered = i < beats.length - 1 && at >= i + 1;
      panel.style.visibility = open > 0 && !covered ? "visible" : "hidden";
      if (open === 0 || covered) return;
      const shut = (1 - open) * 50;
      // Shutters alternate: a level slit, then an upright one.
      panel.style.clipPath = open === 1 ? "none" : i % 2 ? `inset(${shut}% 0)` : `inset(0 ${shut}%)`;
      const leave = i < beats.length - 1 ? ease(at, i + 0.55, i + 1) : 0;
      const body = panel.querySelector<HTMLElement>("[data-body]")!;
      body.style.transform = `scale(${1.25 - open * 0.25 - leave * 0.12})`;
      const word = panel.querySelector<HTMLElement>("[data-word]")!;
      word.style.backgroundPosition = `0 0, 50% ${Math.round(Math.min(1, Math.max(0, (at - i + 0.5) / 1.5)) * 1000) / 10}%`;
    });
  }, []);
  useScene(section, draw);

  if (still) {
    return (
      <section className="gutter bg-ink py-32 text-paper">
        <p className="display max-w-[24ch] text-[8.5vw] sm:text-[6vw]">{quote}</p>
      </section>
    );
  }
  return (
    <section ref={section} className="relative h-[560vh] bg-ink">
      <p className="sr-only">{quote}</p>
      <div ref={stage} aria-hidden="true" className="sticky top-0 isolate h-screen overflow-hidden">
        {beats.map((beat) => <Panel key={beat.word} beat={beat} load={load} />)}
      </div>
    </section>
  );
}
