import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import type { FaqItem, SiteSettings } from "./types";

export const defaultSettings: SiteSettings = {
  announcement: null,
  announcement_active: false,
  phone: null,
  whatsapp: null,
  email: null,
  address: null,
  opening_hours: null,
  facebook_url: null,
};

// Client public (sans cookies) : permet de garder les pages statiques/mises en cache.
export function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

// Si les tables n'existent pas encore, le site continue de fonctionner avec les valeurs par défaut.
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      const db = publicClient();
      if (!db) return defaultSettings;
      const { data, error } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
      if (error || !data) return defaultSettings;
      return { ...defaultSettings, ...(data as Partial<SiteSettings>) };
    } catch {
      return defaultSettings;
    }
  },
  ["site-settings"],
  { revalidate: 60, tags: ["site-settings"] }
);

export const getFaq = unstable_cache(
  async (): Promise<FaqItem[]> => {
    try {
      const db = publicClient();
      if (!db) return [];
      const { data, error } = await db
        .from("faq_items")
        .select("id,question,answer,position,is_published")
        .eq("is_published", true)
        .order("position", { ascending: true });
      if (error || !data) return [];
      return data as FaqItem[];
    } catch {
      return [];
    }
  },
  ["faq-items"],
  { revalidate: 60, tags: ["faq-items"] }
);
