
/* Enix Design — Supabase public data client.
   Runtime values are supplied by config.js (generated locally or during deployment).
   Only a Supabase publishable/anon key belongs in a browser app; never use sb_secret/service_role. */
const enixConfig = window.ENIX_SUPABASE_CONFIG || {};
window.SUPABASE_URL = enixConfig.url || "";
window.SUPABASE_ANON_KEY = enixConfig.publishableKey || "";
(function () {
  const ready = () => {
    let url;
    try {
      url = new URL(window.SUPABASE_URL);
    } catch {
      return false;
    }
    return window.supabase && url.protocol === "https:" &&
      !window.SUPABASE_URL.includes("YOUR_") &&
      typeof window.SUPABASE_ANON_KEY === "string" &&
      !window.SUPABASE_ANON_KEY.includes("YOUR_") &&
      !window.SUPABASE_ANON_KEY.startsWith("sb_secret_");
  };
  window.getSupabaseClient = function () {
    if (!ready()) return null;
    if (!window.__enixSupabase) window.__enixSupabase = window.supabase.createClient(
      window.SUPABASE_URL, window.SUPABASE_ANON_KEY
    );
    return window.__enixSupabase;
  };
  window.loadPortfolioContent = async function () {
    const fallback = await fetch("content.json").then(r => r.json());
    const db = window.getSupabaseClient();
    if (!db) return fallback;
    try {
      const [projects, gallery, testimonials, settings] = await Promise.all([
        db.from("projects").select("*").eq("published", true).order("sort_order"),
        db.from("gallery_images").select("*").eq("published", true).order("sort_order"),
        db.from("testimonials").select("*").eq("published", true).order("sort_order"),
        db.from("site_settings").select("key,value")
      ]);
      if (projects.error || gallery.error || testimonials.error || settings.error) throw new Error("Supabase read failed");
      const config = Object.fromEntries((settings.data || []).map(x => [x.key, x.value]));
      const data = { ...fallback, ...config };
      if (projects.data) data.projects = projects.data.map(p => ({
        title:p.title, category:p.category, year:p.year, desc:p.description || "",
        images:p.image_urls || [], img:p.image_urls?.[0] || ""
      }));
      if (gallery.data) data.gallery = gallery.data.map(g => ({cap:g.caption || "", ratio:g.ratio || "r-45", img:g.image_url}));
      if (Array.isArray(config.galleryFeatured)) data.gallery = [...config.galleryFeatured, ...(data.gallery || []).slice(4)];
      if (testimonials.data) data.testimonials = testimonials.data;
      return data;
    } catch (e) {
      console.warn("Using local portfolio content because Supabase data could not be loaded:", e);
      return fallback;
    }
  };
})();
