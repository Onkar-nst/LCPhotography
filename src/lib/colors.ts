/** Bright colours (ink text on top) and their deep versions for dark backgrounds. */
export const hue = {
  red: "#ff4155",
  gold: "#ffb321",
  teal: "#1fc8b4",
  pink: "#ff74b4",
  leaf: "#a4dc3c",
};
export const deep = {
  red: "#3d0817",
  gold: "#1f1150",
  teal: "#04312f",
  pink: "#3c0b30",
  leaf: "#1c3006",
};
export type Hue = keyof typeof hue;

const byCategory: Record<string, Hue> = { Portrait: "red", Street: "teal", Animal: "leaf", Nature: "gold", Food: "pink" };
/** Every category keeps one colour across the site; unknown ones are pink. */
export const hueFor = (category?: string | null): Hue => byCategory[(category ?? "").trim()] ?? "pink";
