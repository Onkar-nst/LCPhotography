import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

/** Any wide, sharp photo from the Supabase gallery works here. */
const HERO = "https://hvxdwfpxeuygujjhznng.supabase.co/storage/v1/object/public/gallery/uploads/DSC_22b.jpg";
const photo = "absolute inset-0 h-full w-full object-cover object-[72%_50%] sm:object-center";

const WORDS = ["Lucia", "Calderini"];

/** Rendered twice, once per layer, so the lens never cuts the name off. */
function Name() {
  return (
    <div aria-hidden="true" className="gutter pointer-events-none absolute inset-x-0 top-[5.5rem] select-none text-paper sm:top-24">
      <p className="mb-3 text-base font-medium sm:text-lg">Photography, based in Italy</p>
      <div className="display flex flex-col text-[22vw] sm:flex-row sm:gap-[0.22em] sm:text-[12.5vw]" style={{ lineHeight: 0.84 }}>
        {WORDS.map((word) => (
          <span key={word} className="whitespace-nowrap">
            {[...word].map((char, i) => (
              <span key={i} data-letter className="inline-block">{char}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Banner() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = section.current!;
    const view = stage.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const letters = [...view.querySelectorAll<HTMLElement>("[data-letter]")];
    const photos = view.querySelectorAll<HTMLElement>("[data-photo]");
    const half = letters.length / 2; // same letters in both copies

    let w = 0, h = 0;
    let centres: { x: number; y: number }[] = [];
    let pointer: { x: number; y: number } | null = null;
    let x = 0, y = 0, frame = 0;
    const widths = new Array<number>(half).fill(-1);

    const measure = () => {
      w = view.clientWidth;
      h = view.clientHeight;
      letters.forEach((el) => (el.style.fontVariationSettings = ""));
      widths.fill(-1);
      const top = view.getBoundingClientRect().top;
      centres = letters.slice(0, half).map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top - top + r.height / 2 };
      });
    };

    const tick = (time: number) => {
      const travel = root.offsetHeight - h;
      const progress = Math.min(1, Math.max(0, -root.getBoundingClientRect().top / travel));
      // Reach full aperture a little before the section lets go.
      const open = Math.min(1, progress / 0.8);
      const eased = open * open * (3 - 2 * open);

      const t = still ? 0 : time / 1000;
      const rest = pointer ?? {
        x: w * (0.5 + 0.3 * Math.sin(t * 0.5)),
        y: h * (0.52 + 0.2 * Math.sin(t * 0.83 + 1)),
      };
      const goalX = rest.x + (w / 2 - rest.x) * eased;
      const goalY = rest.y + (h / 2 - rest.y) * eased;
      const follow = still ? 1 : 0.12;
      x += (goalX - x) * follow;
      y += (goalY - y) * follow;

      const base = Math.min(w, h) * 0.2;
      const radius = base + (Math.hypot(w, h) * 0.6 - base) * eased;
      lens.current!.style.clipPath = `circle(${radius}px at ${x}px ${y}px)`;
      ring.current!.style.transform = `translate(${x - base}px, ${y - base}px)`;
      ring.current!.style.width = ring.current!.style.height = `${base * 2}px`;
      ring.current!.style.opacity = String(Math.max(0, 1 - open * 12));

      // Both photos pull back together, so the lens stays lined up with what's behind it.
      const zoom = still ? 1 : 1.15 - 0.15 * eased;
      photos.forEach((el) => (el.style.transform = `scale(${zoom})`));

      // Letters widen as the lens passes, like a change of focal length.
      const spread = w * 0.1;
      for (let i = 0; i < half; i++) {
        const dx = centres[i].x - x;
        const dy = (centres[i].y - y) * 0.6;
        const near = still ? 0 : Math.exp(-(dx * dx + dy * dy) / (2 * spread * spread)) * (1 - eased);
        const width = Math.round((75 + 50 * near) * 2) / 2;
        if (width === widths[i]) continue;
        widths[i] = width;
        const value = `"wdth" ${width}, "wght" ${Math.round(700 + 200 * near)}`;
        letters[i].style.fontVariationSettings = value;
        letters[i + half].style.fontVariationSettings = value;
      }
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") pointer = { x: e.clientX, y: e.clientY };
    };
    const onLeave = () => (pointer = null);

    measure();
    x = w * 0.62;
    y = h * 0.4;
    document.fonts.ready.then(measure);

    // Only animate while the hero is on screen.
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(root);
    window.addEventListener("resize", measure);
    view.addEventListener("pointermove", onMove);
    view.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("resize", measure);
      view.removeEventListener("pointermove", onMove);
      view.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section ref={section} className="relative h-[230vh]">
      <h1 className="sr-only">Lucia Calderini, photographer based in Italy</h1>
      <div ref={stage} className="sticky top-0 h-screen overflow-hidden bg-ink">
        <img data-photo src={HERO} alt="Wooden rowing boats moored beside a boathouse on an alpine lake" className={`${photo} brightness-75 contrast-110 grayscale`} />
        <Name />

        <div ref={lens} className="absolute inset-0 bg-ink" style={{ clipPath: "circle(0 at 50% 50%)" }}>
          <img data-photo src={HERO} alt="" className={photo} />
          <div className="absolute inset-x-0 top-0 h-3/5 bg-gradient-to-b from-ink/70 to-transparent" />
          <Name />
        </div>
        <div ref={ring} className="pointer-events-none absolute left-0 top-0 rounded-full border-2 border-paper" />

        <div className="gutter absolute inset-x-0 bottom-8 sm:bottom-10">
          <Link to="/#portfolio" className="btn bg-paper text-ink hover:bg-ink hover:text-paper">View Portfolio</Link>
        </div>
      </div>
    </section>
  );
}
