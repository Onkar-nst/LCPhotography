import { useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { useInView, useReducedMotion } from "motion/react";
import { drop, Loose, Note, Print, tabletop, Tape } from "./Table";
import portrait from "../assets/About_image.jpg";
import type { Hue } from "../lib/colors";
import { ease, lerp, useScene } from "../lib/useScene";

type Chapter = {
  /** Where this part of the story lies on the table, in screens from the start. */
  at: [number, number];
  /** Which side the note is on (wide screens). */
  side: "left" | "right";
  colour: Hue;
  title: string;
  text: string;
  prints: [string, string][];
};

const chapters: Chapter[] = [
  {
    at: [1.1, 0.3],
    side: "left",
    colour: "teal",
    title: "Hungry for new places",
    text: "I'm an Italian-based freelance photographer with a deep hunger for travelling to new places and learning new languages, constantly dancing with the inconsistency that prevents me from actually learning any of them.",
    prints: [
      ["DSC_9335.jpg", "Red paper lanterns strung between buildings"],
      ["DSC_0467.jpg", "A person in a conical straw hat pushing a cart"],
      ["DSC_7713.jpg", "Two people on the crest of a sand dune"],
    ],
  },
  {
    at: [1.35, 1.45],
    side: "right",
    colour: "red",
    title: "Then a shift happened",
    text: "At the beginning of my photography journey landscapes were my main subjects and I stuck with it for a few years. Then a shift happened and people's mind and soul got me more and more fascinated, which caused my lens to move toward portrait and street photography—and my readings to be mainly psychology and philosophy themed.",
    prints: [
      ["DSC_7551.jpg", "Layered mountain ridges at dusk"],
      ["DSC_0075_fin.jpg", "Profile of a woman looking out into the evening"],
      ["DSC_0058.jpg", "An older woman in a patterned jacket looking up"],
    ],
  },
  {
    at: [0.2, 1.7],
    side: "left",
    colour: "pink",
    title: "A life-long passion",
    text: "During middle school I was introduced to photography by my father, who never gave up his life-long passion for this art and tried to pass down to me part of his extensive knowledge (which my teenager stubbornness promptly rejected).",
    prints: [
      ["DSC_7236.jpg", "Close-up of a pink rose"],
      ["DSC_8794.jpg", "A woman walking on a beach, in black and white"],
      ["DSC_1730.jpg", "Blossom on a dark branch"],
    ],
  },
  {
    at: [-0.9, 0.95],
    side: "right",
    colour: "gold",
    title: "A sweet reminder",
    text: "Fast forward a few years, I am now devoted to being a conscious witness of the beauty inside and outside of us and hopefully make you aware of the wonders we often overlook. With my ever-evolving life plans and interests, I find myself consistent in my wish to provide soulful stills that will accompany my clients and my loved ones through their journey, as a sweet reminder to allow some blissfulness into our heart.",
    prints: [
      ["DSC_9351.jpg", "A cat with golden eyes"],
      ["DSC_8451.jpg", "A golden Buddha statue against a white sky"],
      ["DSC_04y.jpg", "A pagoda framed by pines after sunset"],
    ],
  },
];

// Centre of each print, in % of the screen, for a note on the left; mirrored for the right.
const wide = [
  { x: 64, y: 37, w: "sm:w-[23vw]", tilt: -6 },
  { x: 85, y: 47, w: "sm:w-[19vw]", tilt: 7 },
  { x: 69, y: 76, w: "sm:w-[17vw]", tilt: 3 },
];
const narrow = [
  { x: 27, y: 21, w: "w-[43vw]", tilt: -7 },
  { x: 75, y: 24, w: "w-[40vw]", tilt: 6 },
  { x: 51, y: 35, w: "w-[36vw]", tilt: -2 },
];

const stops: [number, number][] = [[0, 0], ...chapters.map((c) => c.at)];
const middle = { x: 0.22, y: 0.82 };
const OVERVIEW = 0.9; // extra scroll for the final pull back

/** Lucia's story as prints and notes scattered over one large table. */
export default function About() {
  const section = useRef<HTMLElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const load = useInView(section, { once: true });
  const still = useReducedMotion();
  const small = innerWidth < 640;

  const draw = useCallback((p: number) => {
    if (!world.current || !cta.current) return;
    const lastStop = stops.length - 1;
    const now = p * (lastStop + 0.7 + OVERVIEW);
    const back = ease(now, lastStop + 0.75, lastStop + 1.45);

    // Slide between stops during the last part of each, lifting the camera on the way.
    let x = 0, y = 0, lift = 0;
    for (let i = 1; i <= lastStop; i++) {
      const go = ease(now, i - 0.36, i);
      x += (stops[i][0] - stops[i - 1][0]) * go;
      y += (stops[i][1] - stops[i - 1][1]) * go;
      lift += Math.sin(go * Math.PI);
    }
    const far = innerWidth < 640 ? 0.29 : 0.295;
    const zoom = lerp(1 - (still ? 0 : lift * 0.3), far, back);
    const turn = still ? 0 : lift * -4 + back * -5;
    world.current.style.transform = `scale(${zoom}) rotate(${turn}deg) translate(${-lerp(x, middle.x, back) * 100}%, ${-lerp(y, middle.y, back) * 100}%)`;

    world.current.querySelectorAll<HTMLElement>("[data-drop]").forEach((el) => {
      drop(el, still ? 1 : (now - Number(el.dataset.drop)) / 0.2, Number(el.dataset.tilt));
    });
    cta.current.style.opacity = String(ease(back, 0.6, 1));
    cta.current.style.visibility = back > 0.6 ? "visible" : "hidden";
  }, [still]);
  useScene(section, draw);

  return (
    <section ref={section} id="about" className="relative" style={{ height: `${(stops.length + 0.7 + OVERVIEW) * 135}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden text-paper" style={tabletop}>
        <div ref={world} className="absolute inset-0 will-change-transform">
          <div className="absolute inset-0">
            <h1 className="display absolute inset-x-0 top-[13%] text-center text-[38vw] sm:left-12 sm:right-auto sm:top-1/2 sm:-translate-y-1/2 sm:text-left sm:text-[min(27vw,46vh)]" style={{ lineHeight: 0.82 }}>About<br />Me</h1>
            <div data-drop={-0.3} data-tilt={-5} className="invisible absolute left-1/2 top-[66%] w-[64vw] sm:left-[72%] sm:top-[52%] sm:w-[min(33vw,62vh)]">
              <Loose>
                <div className="bg-paper p-[4%] shadow-[0_2px_4px_rgb(0_0_0/0.5),0_22px_45px_rgb(0_0_0/0.5)]">
                  <img src={portrait} alt="Portrait of Lucia Calderini looking up at the sky" draggable={false} className="aspect-[4/5] w-full object-cover object-[48%_50%]" />
                </div>
                <Tape colour="red" />
              </Loose>
            </div>
            <div data-drop={0.06} data-tilt={6} className="invisible absolute left-[74%] top-[90%] sm:left-[53%] sm:top-[80%]">
              <Loose><p className="display whitespace-nowrap bg-leaf px-6 py-4 text-[8vw] text-ink shadow-[0_18px_36px_rgb(0_0_0/0.5)] sm:text-[3.6vw]">Based in Italy</p></Loose>
            </div>
          </div>

          {chapters.map(({ at, side, colour, title, text, prints }, c) => (
            <article key={title} className="absolute inset-0" style={{ transform: `translate(${at[0] * 100}%, ${at[1] * 100}%)` }}>
              {prints.map(([file, alt], i) => {
                const spot = small ? narrow[i] : wide[i];
                const flip = !small && side === "right";
                return (
                  <div key={file} data-drop={c + 1 - 0.04 + i * 0.1} data-tilt={flip ? -spot.tilt : spot.tilt} className={`invisible absolute ${spot.w}`} style={{ left: `${flip ? 100 - spot.x : spot.x}%`, top: `${spot.y}%` }}>
                    <Loose><Print file={file} alt={alt} load={load} tape={i === 1 ? colour : undefined} /></Loose>
                  </div>
                );
              })}
              <div data-drop={c + 1 + 0.12} data-tilt={side === "left" ? -2 : 2} className={`invisible absolute left-1/2 top-[70%] w-[90vw] sm:top-1/2 sm:w-[42vw] ${side === "left" ? "sm:left-[27%]" : "sm:left-[73%]"}`}>
                <Loose><Note colour={colour} title={title}>{text}</Note></Loose>
              </div>
            </article>
          ))}
        </div>

        <div ref={cta} className="invisible absolute inset-x-0 bottom-8 text-center">
          <Link to="/#portfolio" className="btn bg-paper text-ink shadow-[0_10px_40px_rgb(0_0_0/0.6)] hover:bg-gold">View Portfolio</Link>
        </div>
      </div>
    </section>
  );
}
