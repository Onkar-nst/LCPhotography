import { useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { useInView, useReducedMotion } from "motion/react";
import Shot from "./Shot";
import { hue, type Hue } from "../lib/colors";
import { FULL, storyFiles, useShrunk, wallFiles } from "../lib/featured";
import { clamp, ease, lerp, useScene } from "../lib/useScene";

const story = [
  {
    title: "Landscapes first",
    text: "At the beginning of my photography journey landscapes were my main subjects and I stuck with it for a few years.",
    alt: "Layered mountain ridges at dusk",
  },
  {
    title: "Then, people",
    text: "Then a shift happened and people's mind and soul got me more and more fascinated, which caused my lens to move toward portrait and street photography.",
    alt: "Profile of a woman looking out into the evening",
  },
  {
    title: "Overlooked wonders",
    text: "I am now devoted to being a conscious witness of the beauty inside and outside of us and hopefully make you aware of the wonders we often overlook.",
    alt: "Two people sitting on the crest of a sand dune",
  },
];

const COLUMNS = 5;
const TILT = -9; // deg
const LEAN = -14; // deg
const DRIFT = [34, -30, 38, -36, 30]; // vw each column travels
const REST = [7, -9, 0, -6, 9]; // vw where each column ends; the middle one must be 0

// Where each part happens, as a share of the scroll.
const FLY = [0.38, 0.53]; // the photo grows from its place in the wall to the whole screen
const SPLIT = [0.57, 0.65]; // and moves aside for the words
const STARTS = [0.6, 0.735, 0.865]; // when each step's words arrive

const BLADES = 6;
const colours: Hue[] = ["gold", "teal", "pink"];

/** A photo cut into upright blades that slide in from above and below. */
function Blades({ file, load }: { file: string; load: boolean }) {
  const src = useShrunk(file, load, FULL);
  return (
    <>
      {Array.from({ length: BLADES }, (_, i) => (
        <div key={i} data-blade className="invisible absolute inset-y-0 overflow-hidden will-change-transform" style={{ left: `${(i * 100) / BLADES}%`, width: `calc(${100 / BLADES}% + 1px)` }}>
          {src && <img src={src} alt="" decoding="async" className="absolute inset-y-0 h-full max-w-none object-cover object-[50%_38%]" style={{ width: `${BLADES * 100}%`, left: `${-i * 100}%` }} />}
        </div>
      ))}
    </>
  );
}

/** The small copy is already on the wall; the large one takes over as soon as it is ready. */
function Lead({ load }: { load: boolean }) {
  const large = useShrunk(storyFiles[0], load, FULL);
  return (
    <>
      <div className="absolute inset-0"><Shot file={storyFiles[0]} load={load} /></div>
      {large && <img src={large} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
    </>
  );
}

function StaticStory({ load }: { load: boolean }) {
  return (
    <div className="gutter grid gap-16 bg-gold py-28 text-ink md:grid-cols-3">
      {story.map((step, i) => (
        <div key={step.title}>
          <div className="aspect-[3/4]"><Shot file={storyFiles[i]} load={load} alt={step.alt} /></div>
          <h2 className="display mt-6 text-5xl">{step.title}</h2>
          <p className="mt-4 text-lg">{step.text}</p>
        </div>
      ))}
    </div>
  );
}

/** A leaning wall of photographs; one breaks out, fills the screen, then tells the story. */
export default function PhotoWall() {
  const section = useRef<HTMLElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const load = useInView(section, { once: true, margin: "1200px 0px 1200px 0px" });
  const still = useReducedMotion();

  const draw = useCallback((p: number) => {
    if (!wall.current || !flyer.current || !words.current || !title.current) return;
    const w = innerWidth;
    const h = innerHeight;
    const roll = clamp(p / FLY[0]);
    const zoom = lerp(0.72, 1.12, ease(p, 0, FLY[0])) + ease(p, ...(FLY as [number, number])) * 0.5;

    wall.current.style.transform = `translate(-50%, -50%) scale(${zoom}) rotate(${TILT}deg) skewX(${LEAN}deg)`;
    [...wall.current.children].forEach((column, c) => {
      (column as HTMLElement).style.transform = `translateY(${(1 - roll) * DRIFT[c] + REST[c]}vw)`;
    });
    title.current.style.opacity = String(1 - ease(p, 0.05, 0.16)); // carries the dark veil with it
    title.current.style.fontStretch = `${lerp(75, 125, ease(p, 0, 0.16))}%`;

    // The photo in the middle of the wall lifts off and grows until it is all you see,
    // then its edge draws back to one side (or the top half, on a phone).
    const fly = ease(p, FLY[0], FLY[1]);
    const aside = ease(p, SPLIT[0], SPLIT[1]);
    const tile = wall.current.querySelector<HTMLElement>("[data-lift]")!;
    const from = tile.getBoundingClientRect();
    const stageTop = wall.current.parentElement!.getBoundingClientRect().top;
    const wide = w >= 768;
    const left = wide ? w * 0.46 * aside : 0;
    const bottom = wide ? 0 : h * 0.52 * aside;
    const width = lerp(tile.offsetWidth * zoom, w - left, fly);
    const height = lerp(tile.offsetHeight * zoom, h - bottom, fly);
    const x = lerp(from.left + from.width / 2, left + (w - left) / 2, fly);
    const y = lerp(from.top + from.height / 2 - stageTop, (h - bottom) / 2, fly);
    const box = flyer.current.style;
    box.visibility = p > FLY[0] ? "visible" : "hidden";
    box.width = `${width}px`;
    box.height = `${height}px`;
    box.transform = `translate(${x - width / 2}px, ${y - height / 2}px) rotate(${TILT * (1 - fly)}deg) skewX(${LEAN * (1 - fly)}deg)`;
    wall.current.style.visibility = fly === 1 ? "hidden" : "visible";

    flyer.current.querySelectorAll<HTMLElement>("[data-next]").forEach((shot, n) => {
      const start = STARTS[n + 1] - 0.045;
      shot.querySelectorAll<HTMLElement>("[data-blade]").forEach((blade, i) => {
        const slide = ease(p, start + i * 0.006, start + 0.045 + i * 0.006);
        blade.style.visibility = slide > 0 ? "visible" : "hidden";
        blade.style.transform = `translateY(${(1 - slide) * (i % 2 ? 101 : -101)}%)`;
      });
    });

    words.current.querySelectorAll<HTMLElement>("[data-step]").forEach((step, i) => {
      const next = STARTS[i + 1];
      const enter = (delay: number) => ease(p, STARTS[i] + delay, STARTS[i] + delay + 0.035);
      const leave = next ? ease(p, next - 0.04, next - 0.01) : 0;
      step.style.visibility = p > STARTS[i] && leave < 1 ? "visible" : "hidden";
      step.querySelectorAll<HTMLElement>("[data-line]").forEach((line, n) => {
        line.style.transform = `translateY(${(1 - enter(n * 0.01)) * 115 - leave * 115}%)`;
      });
      const rest = step.querySelector<HTMLElement>("[data-rest]")!;
      rest.style.opacity = String(enter(0.02) * (1 - leave));
      rest.style.transform = `translateY(${(1 - enter(0.02)) * 40}px)`;
    });
  }, []);

  useScene(section, draw);

  if (still) return <section ref={section}><StaticStory load={load} /></section>;

  return (
    <section ref={section} className="relative h-[680vh] bg-ink">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div ref={wall} aria-hidden="true" className="absolute left-1/2 top-1/2 flex w-[250vw] gap-[2.4vw] will-change-transform md:w-[135vw] md:gap-[1.2vw]">
          {Array.from({ length: COLUMNS }, (_, c) => (
            <div key={c} className="flex flex-1 flex-col gap-[2.4vw] will-change-transform md:gap-[1.2vw]">
              {wallFiles.slice(c * COLUMNS, (c + 1) * COLUMNS).map((file, r) => (
                <div key={file} data-lift={c === 2 && r === 2 ? "" : undefined} className="aspect-[3/4] overflow-hidden bg-paper/10">
                  <Shot file={file} load={load} />
                </div>
              ))}
            </div>
          ))}
        </div>

        <h2 ref={title} className="display pointer-events-none absolute inset-0 grid place-items-center bg-ink/60 text-center text-[17vw] text-paper sm:text-[13vw]">
          Places and people
        </h2>

        <div ref={words} className="absolute inset-0 text-paper">
          {story.map((step, i) => (
            <div key={step.title} data-step className="gutter invisible absolute inset-x-0 top-[51%] md:inset-y-0 md:right-auto md:flex md:w-[46%] md:flex-col md:justify-center">
              <h3 className="display text-[16vw] md:text-[8.6vw]" style={{ color: hue[colours[i]] }}>
                {step.title.split(" ").map((word) => (
                  <span key={word} className="-mb-[0.12em] mr-[0.2em] inline-block overflow-hidden pb-[0.12em] align-top last:mr-0">
                    <span data-line className="inline-block">{word}</span>
                  </span>
                ))}
              </h3>
              <div data-rest>
                <p className="mt-4 max-w-[36ch] text-base font-medium leading-snug md:mt-7 md:text-2xl">{step.text}</p>
                {i === story.length - 1 && <Link to="/about" className="btn mt-5 bg-paper !py-3 text-ink hover:bg-gold md:mt-9 md:!py-4">About Me</Link>}
              </div>
            </div>
          ))}
        </div>

        <div ref={flyer} role="img" aria-label={story.map((s) => s.alt).join("; ")} className="invisible absolute left-0 top-0 overflow-hidden will-change-transform">
          <Lead load={load} />
          {storyFiles.slice(1).map((file) => (
            <div key={file} data-next className="absolute inset-0"><Blades file={file} load={load} /></div>
          ))}
        </div>
      </div>
    </section>
  );
}
