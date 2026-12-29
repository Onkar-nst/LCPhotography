import { useCallback, useEffect, useRef, useState } from "react";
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
  [toward, "Utsav", "1/1", "60% 60%"],
  [away, "Street", "4/5", "5% 50%"],
  [toward, "Portrait", "3/4", "42% 50%"],
  [toward, "Street", "3/2", "0% 90%"],
  [away, "Utsav", "1/1", "80% 100%"],
  [toward, "Utsav", "4/5", "100% 50%"],
  [away, "Portrait", "4/5", "75% 50%"],
  [toward, "Street", "1/1", "0% 0%"],
  [away, "Utsav", "3/2", "30% 60%"],
].map(([url, category, aspect, position], i) => ({
  id: `sample-${i}`,
  url,
  category,
  crop: { aspect, position },
}));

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

    if (supabase) {
      supabase
        .from("images")
        .select("category")
        .then(({ data, error }) => {
          if (error) console.error("Could not load categories:", error.message);
          else tally(data);
        });
    } else if (usingSamples) {
      tally(samples);
    }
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

    let next: Page;
    if (supabase) {
      let query = supabase
        .from("images")
        .select("id, url, category")
        .order("id", { ascending: false })
        .range(have.length, have.length + PAGE_SIZE - 1);
      if (cat !== ALL) query = query.eq("category", cat);

      const { data, error } = await query;
      if (error) {
        console.error("Could not load photographs:", error.message);
        if (current.current === cat) setStatus("error");
        return;
      }
      // Dedupe: StrictMode and quick filter changes can request a page twice.
      const seen = new Set(have.map((p) => p.id));
      const fresh = (data as Photo[]).filter((p) => !seen.has(p.id));
      next = { photos: [...have, ...fresh], done: data.length < PAGE_SIZE };
    } else if (usingSamples) {
      next = { photos: samples.filter((p) => cat === ALL || p.category === cat), done: true };
    } else {
      setStatus("error");
      return;
    }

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
