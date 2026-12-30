import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react";
import { hue, hueFor } from "../lib/colors";
import ImageModal from "./ImageModal";
import { ALL, useCategories, usePhotos, usingSamples, type Photo } from "../lib/photos";

/** How far each column swings with scroll speed, in px. */
const SWING = [70, -45, 95, -60];

function useColumnCount() {
  const read = () => (innerWidth >= 900 ? 3 : 2);
  const [count, setCount] = useState(read);
  useEffect(() => {
    const update = () => setCount(read());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return count;
}

export const altFor = (photo: Photo) =>
  `${photo.category ? `${photo.category} photograph` : "Photograph"} by Lucia Calderini`;

function Tile({ photo, onOpen }: { photo: Photo; onOpen: (e: React.MouseEvent) => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const near = useInView(ref, { once: true, margin: "0px 0px -8% 0px" });
  // Native loading="lazy" never fires here: the closed iris clips the image, so Chrome
  // treats it as off screen. Watch the unclipped frame instead.
  const fetchNow = useInView(ref, { once: true, margin: "800px 0px 800px 0px" });
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={`Open ${altFor(photo)}`}
      className="group relative block w-full overflow-hidden bg-paper/10"
      style={{ aspectRatio: photo.crop?.aspect ?? (loaded ? undefined : "4/5") }}
    >
      <motion.span
        className="block h-full w-full"
        initial={{ clipPath: "circle(0% at 50% 50%)" }}
        animate={near && loaded ? { clipPath: "circle(75% at 50% 50%)" } : undefined}
        transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
      >
        <img
          src={fetchNow ? photo.url : undefined}
          alt=""
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          style={{ objectPosition: photo.crop?.position }}
        />
      </motion.span>
      {photo.category && (
        <span className="absolute bottom-0 left-0 translate-y-full px-3 py-1.5 text-sm font-semibold text-ink transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0" style={{ background: hue[hueFor(photo.category)] }}>
          {photo.category}
        </span>
      )}
    </button>
  );
}

function Column({ speed, swing, children }: { speed: MotionValue<number>; swing: number; children: React.ReactNode }) {
  const y = useTransform(speed, [-3500, 3500], [-swing, swing]);
  return <motion.div style={{ y }} className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-5">{children}</motion.div>;
}

export default function Portfolio() {
  const [category, setCategory] = useState(ALL);
  const [open, setOpen] = useState<{ index: number; x: number; y: number } | null>(null);
  const counts = useCategories();
  const { photos, done, status, loadMore } = usePhotos(category);
  const columns = useColumnCount();
  const still = useReducedMotion();

  const heading = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: heading, offset: ["start end", "start 0.15"] });
  const stretch = useTransform(scrollYProgress, [0.1, 1], ["118%", "75%"]);

  const { scrollY } = useScroll();
  const speed = useSpring(useVelocity(scrollY), { stiffness: 140, damping: 28 });

  const categories = [ALL, ...Object.keys(counts).filter((c) => c !== ALL).sort()];

  return (
    <section id="portfolio" className="overflow-hidden bg-ink pb-28 text-paper pt-24 sm:pt-32">
      <div className="gutter">
        <motion.h2 ref={heading} style={{ fontStretch: stretch }} className="display text-[13vw] sm:whitespace-nowrap sm:text-[11vw]">Through My Lens</motion.h2>

        <div role="group" aria-label="Filter photographs" className="mb-10 mt-10 flex flex-wrap gap-x-7 gap-y-2 sm:mb-14">
          {categories.map((name) => {
            const active = name === category;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(name)}
                className={`relative py-2 text-xl transition-[font-stretch,color] duration-300 sm:text-2xl ${active ? "font-bold" : "font-medium"}`}
                style={{ fontStretch: active ? "115%" : "85%", color: name !== ALL ? hue[hueFor(name)] : undefined }}
              >
                {name}
                {counts[name] !== undefined && <span className="ml-1.5 text-sm font-medium tabular-nums">{counts[name]}</span>}
                {active && <motion.span layoutId="filter" className="absolute inset-x-0 bottom-0 h-[3px] bg-current" />}
              </button>
            );
          })}
        </div>

        {usingSamples && (
          <p className="mb-8 max-w-prose bg-gold px-4 text-ink py-3 text-sm">
            Stand-in frames, shown only on your computer. Add your Supabase key to .env to load the real photographs.
          </p>
        )}

        <div key={`${category}-${columns}`} className="focus-grid flex items-start gap-3 sm:gap-5">
          {Array.from({ length: columns }, (_, c) => (
            <Column key={c} speed={speed} swing={still ? 0 : SWING[c]}>
              {photos.map((photo, i) =>
                i % columns === c ? (
                  <Tile key={photo.id} photo={photo} onOpen={(e) => {
                    // Keyboard activation reports 0,0; open from the tile's centre instead.
                    const box = e.currentTarget.getBoundingClientRect();
                    setOpen({ index: i, x: e.clientX || box.left + box.width / 2, y: e.clientY || box.top + box.height / 2 });
                  }} />
                ) : null
              )}
              {status === "loading" && <div className="aspect-[4/5] animate-pulse bg-paper/15" />}
            </Column>
          ))}
        </div>

        <div className="mt-14 text-center" aria-live="polite">
          {status === "error" && (
            <>
              <p className="mb-5 text-lg">The photographs couldn’t be loaded. Check your connection and try again.</p>
              <button type="button" onClick={loadMore} className="btn bg-paper text-ink hover:bg-gold">Try again</button>
            </>
          )}
          {status === "ready" && photos.length === 0 && <p className="text-lg">No photographs here yet.</p>}
          {status === "ready" && !done && (
            <button type="button" onClick={loadMore} className="btn bg-paper text-ink hover:bg-gold">Show more photographs</button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && <ImageModal photos={photos} start={open.index} origin={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </section>
  );
}
