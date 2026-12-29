import { useEffect } from "react";
import Lenis from "lenis";
import { useLocation } from "react-router-dom";

let lenis: Lenis | null = null;

export const lockScroll = () => {
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";
};
export const unlockScroll = () => {
  document.documentElement.style.overflow = "";
  lenis?.start();
};

/** Smooth scrolling, plus scroll-to-top / scroll-to-#hash on navigation. */
export function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const instance = new Lenis({ autoRaf: true, lerp: 0.11 });
    lenis = instance;
    return () => {
      instance.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
      lenis?.resize();
      if (target) {
        if (lenis) lenis.scrollTo(target, { duration: 1.6 });
        else target.scrollIntoView();
      } else if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo(0, 0);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [location]);

  return null;
}
