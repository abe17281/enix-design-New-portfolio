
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
    const CACHE_KEY = "enix-portfolio-content-v1";
    const cached = (() => { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch { return null; } })();
    const fallbackPromise = fetch("content.json", { cache: "force-cache" }).then(r => {
      if (!r.ok) throw new Error("Could not load local portfolio content");
      return r.json();
    });
    // Returning cached content makes repeat visits render immediately. On a first visit,
    // local content is the fast fallback instead of holding the entire page for Supabase.
    const fallback = cached || await fallbackPromise;
    const db = window.getSupabaseClient();
    if (!db) return fallback;
    const refresh = (async () => {
      const [projects, gallery, testimonials, settings] = await Promise.all([
        db.from("projects").select("*").eq("published", true).order("sort_order"),
        db.from("gallery_images").select("*").eq("published", true).order("sort_order"),
        db.from("testimonials").select("*").eq("published", true).order("sort_order"),
        db.from("site_settings").select("key,value")
      ]);
      if (projects.error || gallery.error || testimonials.error || settings.error) throw new Error("Supabase read failed");
      const config = Object.fromEntries((settings.data || []).map(x => [x.key, x.value]));
      const data = { ...fallback, ...config };
      if (Array.isArray(config.heroImages)) {
        data.heroImages = [...config.heroImages];
        if (!data.heroImages[2]) data.heroImages[2] = config.portrait || fallback.portrait;
      } else data.heroImages = [...(fallback.heroImages || []), fallback.portrait].slice(0, 3);
      data.aboutPortrait = config.aboutPortrait || fallback.aboutPortrait;
      data.aboutPortraitCaption = config.aboutPortraitCaption ?? fallback.aboutPortraitCaption ?? '';
      data.aboutSkills = Array.isArray(config.aboutSkills) ? config.aboutSkills : (fallback.aboutSkills || ['Photoshop','Illustrator','InDesign','Procreate']);
      data.aboutDescription = config.aboutDescription || fallback.aboutDescription || "I'm Enioluwa Abe, a Graphics designer passionate about turning ideas into meaningful visual experiences. I enjoy exploring creative concepts, experimenting with designs and crafting visuals that communicate stories, capture attention and leave a lasting impression.";
      if (projects.data) data.projects = projects.data.map(p => ({ title:p.title, category:p.category, year:p.year, desc:p.description || "", images:p.image_urls || [], img:p.image_urls?.[0] || "" }));
      if (gallery.data) data.gallery = gallery.data.map(g => ({ cap:g.caption || "", ratio:g.ratio || "r-45", img:g.image_url }));
      if (Array.isArray(config.galleryFeatured)) data.gallery = [...config.galleryFeatured, ...(data.gallery || []).slice(4)];
      if (testimonials.data) data.testimonials = testimonials.data;
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch {}
      return data;
    })();
    // Do not block first paint for a slow/unavailable database. A successful refresh
    // is cached for the next visit; content remains editable in the admin dashboard.
    if (cached) {
      refresh.catch(e => console.warn("Portfolio background refresh failed:", e));
      return cached;
    }
    try {
      return await Promise.race([refresh, new Promise(resolve => setTimeout(() => resolve(fallback), 1800))]);
    } catch (e) {
      console.warn("Using cached/local portfolio content because Supabase could not be loaded:", e);
      return fallback;
    }
  };
})();
