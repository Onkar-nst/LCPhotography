import { useEffect, type RefObject } from "react";

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of v between a and b, eased at both ends. */
export const ease = (v: number, a: number, b: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * Drives a pinned scene: calls draw every frame with 0..1 progress through a tall section,
 * only while that section is on screen. draw must be stable (module function or useCallback).
 */
export function useScene(section: RefObject<HTMLElement>, draw: (progress: number) => void) {
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    let frame = 0;
    const tick = () => {
      draw(clamp(-root.getBoundingClientRect().top / (root.offsetHeight - innerHeight)));
      frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [section, draw]);
}
