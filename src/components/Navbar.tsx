import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import Signature from "./Signature";
import { lockScroll, unlockScroll } from "../lib/scroll";

const links = [
  { name: "Home", to: "/" },
  { name: "Portfolio", to: "/#portfolio" },
  { name: "About", to: "/about" },
  { name: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [menu, setMenu] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { pathname, hash } = useLocation();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const before = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - before) > 4) setHidden(y > before && y > 200);
  });

  useEffect(() => {
    if (!menu) return;
    lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  const isActive = (to: string) => to === pathname + hash;

  return (
    <header>
      <motion.div
        className="gutter pointer-events-none fixed inset-x-0 top-4 z-50 flex items-center justify-between sm:top-6 [&>*]:pointer-events-auto"
        animate={{ y: hidden && !menu ? -110 : 0 }}
        transition={{ duration: 0.4, ease: [0.7, 0, 0.2, 1] }}
        onFocusCapture={() => setHidden(false)}
      >
        <Link to="/" onClick={() => setMenu(false)} aria-label="Lucia Calderini Photography, home" className="grid h-14 w-14 place-items-center rounded-full bg-paper text-ink transition-colors hover:bg-gold">
          <Signature className="h-8" />
        </Link>

        <nav aria-label="Main" className="flex rounded-full bg-paper p-1.5 text-ink max-md:hidden">
          {links.map(({ name, to }) => (
            <Link key={name} to={to} aria-current={isActive(to) ? "page" : undefined} className="relative rounded-full px-5 py-2.5 text-base font-medium">
              {isActive(to) && <motion.span layoutId="nav" className="absolute inset-0 rounded-full bg-gold" />}
              <span className="relative">{name}</span>
            </Link>
          ))}
        </nav>

        <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="menu" className="h-14 rounded-full bg-paper px-6 text-base font-semibold text-ink md:hidden">
          {menu ? "Close" : "Menu"}
        </button>
      </motion.div>

      <AnimatePresence>
        {menu && (
          <motion.nav
            id="menu"
            aria-label="Main"
            className="gutter fixed inset-0 z-40 flex flex-col justify-end bg-gold pb-12 text-ink md:hidden"
            initial={{ clipPath: "circle(0vmax at 85% 44px)" }}
            animate={{ clipPath: "circle(130vmax at 85% 44px)" }}
            exit={{ clipPath: "circle(0vmax at 85% 44px)" }}
            transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
          >
            {links.map(({ name, to }) => (
              <Link key={name} to={to} onClick={() => setMenu(false)} className="display py-2 text-[18vw]">{name}</Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
