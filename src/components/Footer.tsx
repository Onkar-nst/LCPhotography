import { useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, useScroll, useTransform } from "motion/react";
import Signature from "./Signature";

// TODO: replace "#" with the real profile addresses.
const socials = [
  { name: "Instagram", href: "#" },
  { name: "Facebook", href: "#" },
  { name: "Twitter", href: "#" },
];

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const fontStretch = useTransform(scrollYProgress, [0.2, 1], ["75%", "112%"]);

  return (
    <footer ref={ref} className="gutter relative z-10 overflow-hidden bg-gold pb-8 pt-20 text-ink sm:pt-28">
      {pathname !== "/contact" && (
        <div className="mb-24 sm:mb-36">
          <motion.p style={{ fontStretch }} className="display whitespace-nowrap text-[6.9vw]">Ready to work together?</motion.p>
          <Link to="/contact" className="btn mt-10 bg-ink text-paper hover:bg-paper hover:text-ink">Get in Touch</Link>
        </div>
      )}

      <div className="flex flex-col justify-between gap-12 sm:flex-row sm:items-end">
        <div>
          <Signature className="mb-6 h-24" />
          <p className="max-w-[36ch] text-lg leading-snug">
            Capturing moments, creating memories. Let’s make your story timeless.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-7 gap-y-2 text-lg font-semibold">
          {socials.map(({ name, href }) => (
            <li key={name}>
              <a href={href} className="underline decoration-2 underline-offset-8 transition-all hover:decoration-[6px]">{name}</a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-14 text-sm">&copy; {new Date().getFullYear()} Lucia Calderini Photography. All rights reserved.</p>
    </footer>
  );
}
