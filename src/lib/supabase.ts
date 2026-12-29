import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// createClient throws when keys are missing, which would blank the whole site.
export const supabase = url && key ? createClient(url, key) : null;
