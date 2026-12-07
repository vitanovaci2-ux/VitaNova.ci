/** URL publique du site (sans slash final). Définissez NEXT_PUBLIC_SITE_URL sur Render. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://vitanova-ci.onrender.com").replace(/\/+$/, "");
