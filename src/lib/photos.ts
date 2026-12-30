import { useCallback, useEffect, useRef, useState } from "react";
import { categoryOf } from "./categories";
import { supabase } from "./supabase";
import away from "../assets/hero-away.jpg";
import toward from "../assets/About_image.jpg";

export type Photo = {
  id: string;
  url: string;
  category: string | null;
  /** Only set on the stand-in frames shown before Supabase is connected. */
  crop?: { aspect: string; position: string };
};

export const ALL = "All";
const PAGE_SIZE = 16;

/** True when running locally without keys: the gallery shows stand-in frames. */
export const usingSamples = !supabase && import.meta.env.DEV;

const samples: Photo[] = [
  [toward, "Portrait", "4/5", "50% 50%"],
  [away, "Street", "3/2", "100% 40%"],
  [away, "Portrait", "3/4", "88% 40%"],
  [toward, "Nature", "1/1", "60% 60%"],
  [away, "Street", "4/5", "5% 50%"],
  [toward, "Portrait", "3/4", "42% 50%"],
  [toward, "Street", "3/2", "0% 90%"],
  [away, "Nature", "1/1", "80% 100%"],
  [toward, "Nature", "4/5", "100% 50%"],
  [away, "Portrait", "4/5", "75% 50%"],
  [toward, "Street", "1/1", "0% 0%"],
  [away, "Nature", "3/2", "30% 60%"],
].map(([url, category, aspect, position], i) => ({
  id: `sample-${i}`,
  url,
  category,
  crop: { aspect, position },
}));

let rows: Promise<Photo[]> | undefined;

/**
 * Every row, newest first, with its category corrected. Fetched once and shared, because
 * corrected categories can't be filtered in the query. Rejects on failure so it can be retried.
 */
function allPhotos(): Promise<Photo[]> {
  if (!supabase) return usingSamples ? Promise.resolve(samples) : Promise.reject(new Error("Supabase is not configured"));
  const db = supabase;
  rows ??= (async () => {
    const { data, error } = await db.from("images").select("id, url, category").order("id", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as Photo[]).map((p) => ({ ...p, category: categoryOf(p.url, p.category) }));
  })().catch((error) => {
    rows = undefined;
    throw error;
  });
  return rows;
}

/** Categories come from the table itself, so new ones appear without a code change. */
export function useCategories() {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let live = true;
    const tally = (rows: { category: string | null }[]) => {
      const next: Record<string, number> = { [ALL]: rows.length };
      for (const { category } of rows) {
        if (category) next[category] = (next[category] ?? 0) + 1;
      }
      if (live) setCounts(next);
    };

    allPhotos().then(tally, (error) => console.error("Could not load categories:", error.message));
    return () => {
      live = false;
    };
  }, []);

  return counts;
}

type Page = { photos: Photo[]; done: boolean };

export function usePhotos(category: string) {
  const cache = useRef(new Map<string, Page>());
  const current = useRef(category);
  const [page, setPage] = useState<Page>({ photos: [], done: false });
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async (cat: string) => {
    const have = cache.current.get(cat)?.photos ?? [];
    setStatus("loading");

    let all: Photo[];
    try {
      all = await allPhotos();
    } catch (error) {
      console.error("Could not load photographs:", (error as Error).message);
      if (current.current === cat) setStatus("error");
      return;
    }
    const matching = cat === ALL ? all : all.filter((p) => p.category === cat);
    const end = have.length + PAGE_SIZE;
    const next: Page = { photos: matching.slice(0, end), done: end >= matching.length };

    cache.current.set(cat, next);
    if (current.current === cat) {
      setPage(next);
      setStatus("ready");
    }
  }, []);

  useEffect(() => {
    current.current = category;
    const cached = cache.current.get(category);
    if (cached) {
      setPage(cached);
      setStatus("ready");
    } else {
      setPage({ photos: [], done: false });
      load(category);
    }
  }, [category, load]);

  return { ...page, status, loadMore: () => load(category) };
}
