import { useEffect, useState } from "react";

const BASE = "https://hvxdwfpxeuygujjhznng.supabase.co/storage/v1/object/public/gallery/uploads/";

/**
 * Photos used in the home page scroll scenes: file name in Supabase Storage + the word shown with it.
 * Chosen for being striking and under ~0.5 MB. Swap any line for another file in the same folder.
 */
export const featured = [
  { file: "DSC_0058.jpg", word: "Portrait" },
  { file: "DSC_7562.jpg", word: "Portrait" },
  { file: "DSC_0467.jpg", word: "Portrait" },
  { file: "DSC_8332.jpg", word: "Portrait" },
  { file: "DSC_0075_fin.jpg", word: "Portrait" },
  { file: "DSC_9225 (2).jpg", word: "Street" },
  { file: "DSC_9335.jpg", word: "Street" },
  { file: "DSC_1g.jpg", word: "Street" },
  { file: "DSC_9825.jpg", word: "Street" },
  { file: "DSC_9379.jpg", word: "Street" },
  { file: "DSC_8451.jpg", word: "Street" },
  { file: "DSC_7558.jpg", word: "Street" },
  { file: "DSC_9452.jpg", word: "Street" },
  { file: "DSC_9351.jpg", word: "Animal" },
  { file: "DSC_0907.jpg", word: "Animal" },
  { file: "DSC_0680.jpg", word: "Animal" },
  { file: "DSC_0322.jpg", word: "Nature" },
  { file: "DSC_1730.jpg", word: "Nature" },
];

/** Shown as the story after the wall, in this order. */
export const storyFiles = ["DSC_7551.jpg", "DSC_0075_fin.jpg", "DSC_7713.jpg"];

/** Five columns of five. The very middle one (index 12) is the photo that flies out of the wall. */
export const wallFiles = [
  "DSC_0058.jpg", "DSC_9721.jpg", "DSC_9225 (2).jpg", "DSC_7236.jpg", "DSC_8794.jpg",
  "DSC_0322.jpg", "DSC_7562.jpg", "DSC_9452.jpg", "DSC_9351.jpg", "DSC_9335.jpg",
  "DSC_0467.jpg", "DSC_8451.jpg", storyFiles[0], "DSC_0075_fin.jpg", "DSC_7558.jpg",
  "DSC_9379.jpg", "DSC_0907.jpg", "DSC_7713.jpg", "DSC_2320.jpg", "DSC_9825.jpg",
  "DSC_1730.jpg", "DSC_8332.jpg", "DSC_1g.jpg", "DSC_0680.jpg", "DSC_0085.jpg",
];

const small = new Map<string, Promise<string>>();

const waiting = new Map<string, (url: string) => void>();
let worker: Worker | undefined;

function getWorker() {
  if (!worker) {
    worker = new Worker(new URL("./shrink.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }: MessageEvent<{ id: string; blob?: Blob }>) => {
      waiting.get(data.id)?.(data.blob ? URL.createObjectURL(data.blob) : "");
      waiting.delete(data.id);
    };
    worker.onerror = () => {
      waiting.forEach((done) => done(""));
      waiting.clear();
    };
  }
  return worker;
}

/**
 * The originals are ~12 megapixels; moving dozens of those stutters. Shrink each size once
 * in a worker and share the result between scenes.
 */
function shrink(file: string, width: number) {
  const id = `${file}@${width}`;
  let job = small.get(id);
  if (!job) {
    const url = BASE + encodeURIComponent(file);
    job = new Promise<string>((done) => {
      waiting.set(id, done);
      getWorker().postMessage({ id, url, width });
    }).then((result) => result || url);
    small.set(id, job);
  }
  return job;
}

/** Width for photos that fill the screen. */
export const FULL = innerWidth < 768 ? 1400 : 2200;

export function useShrunk(file: string, enabled: boolean, width = 900) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    shrink(file, width).then((url) => live && setSrc(url));
    return () => {
      live = false;
    };
  }, [file, enabled, width]);
  return src;
}

/** The spinning ring. */
export const ringFiles = [
  "DSC_9335.jpg", "DSC_7551.jpg", "DSC_8332.jpg", "DSC_0907.jpg", "DSC_7236.jpg", "DSC_9452.jpg",
  "DSC_7713.jpg", "DSC_0322.jpg", "DSC_0467.jpg", "DSC_2320.jpg", "DSC_9225 (2).jpg", "DSC_9351.jpg",
];

/** One photo per colour. */
export const colourFiles = {
  red: "DSC_9335.jpg",
  gold: "DSC_8451.jpg",
  teal: "DSC_04y.jpg",
  pink: "DSC_7236.jpg",
  leaf: "DSC_9717.jpg",
};

/**
 * A photo that can fill the screen. `focus` is the subject's place in the picture (x%, y%):
 * the crop keeps it in view and the focus frame lands on it.
 */
export type Focal = { file: string; focus: [number, number]; alt: string };

export const reel: (Focal & { title: string; category: string })[] = [
  { file: "DSC_9351.jpg", focus: [68, 53], title: "The stare", category: "Animal", alt: "A cat with golden eyes looking straight into the lens" },
  { file: "DSC_0075_fin.jpg", focus: [42, 32], title: "The glance", category: "Portrait", alt: "Profile of a woman looking out of a dark interior" },
  { file: "DSC_22b.jpg", focus: [72, 69], title: "The stillness", category: "Nature", alt: "Wooden boats moored beside a boathouse on an alpine lake" },
  { file: "DSC_0907.jpg", focus: [62, 31], title: "The drift", category: "Animal", alt: "Koi swimming in black water" },
  { file: "DSC_3429.jpg", focus: [47, 34], title: "The pause", category: "Portrait", alt: "A woman in pale linen standing at a turquoise door" },
  { file: "DSC_0467.jpg", focus: [37, 37], title: "The way home", category: "Portrait", alt: "A person in a conical straw hat seen from behind" },
  { file: "DSC_7713.jpg", focus: [46, 38], title: "The horizon", category: "Portrait", alt: "Two people sitting on the crest of a sand dune" },
];
