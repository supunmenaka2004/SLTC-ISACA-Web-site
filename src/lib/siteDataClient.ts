/**
 * High-Performance Client-Side Site Data Cache, Image Preloader & Live Auto-Sync
 * Automatically pushes Admin Panel changes to open public website tabs without page reload.
 */

export interface PublicSiteData {
  revision?: number;
  theme?: any;
  siteSettings?: any;
  homepage?: any;
  aboutContent?: any;
  team?: any[];
  committee?: any[];
  projects?: any[];
  news?: any[];
  newsCategories?: string[];
}

let memoryCache: PublicSiteData | null = null;
let currentRevision: number | null = null;
let lastFetchTime = 0;
let inFlightPromise: Promise<PublicSiteData | null> | null = null;
let latestRequestId = 0;
let liveSyncStarted = false;
let sseHealthy = false;
const listeners = new Set<(data: PublicSiteData) => void>();

function preloadImages(data: PublicSiteData) {
  if (typeof window === "undefined") return;

  const urlsToPreload: string[] = [];

  data.committee?.forEach((m) => {
    if (m.image && typeof m.image === "string") urlsToPreload.push(m.image);
  });

  data.team?.forEach((t) => {
    if (t.image && typeof t.image === "string") urlsToPreload.push(t.image);
  });

  data.news?.slice(0, 10).forEach((n) => {
    if (n.image && typeof n.image === "string") urlsToPreload.push(n.image);
  });

  if (data.theme?.logo?.mainLogo) urlsToPreload.push(data.theme.logo.mainLogo);
  if (data.theme?.logo?.transparentLogo) urlsToPreload.push(data.theme.logo.transparentLogo);

  urlsToPreload.forEach((url) => {
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
    } catch {}
  });
}

export async function getPublicSiteData(forceRefresh = false): Promise<PublicSiteData | null> {
  const now = Date.now();

  // Instant Memory Return if fresh within 4 seconds and not forced
  if (!forceRefresh && memoryCache && now - lastFetchTime < 4000) {
    return memoryCache;
  }

  // Deduplicate concurrent in-flight requests across multiple components
  if (inFlightPromise && !forceRefresh) {
    return inFlightPromise;
  }

  const requestId = ++latestRequestId;
  const fetchPromise = (async () => {
    try {
      const res = await fetch(`/api/public/site-data?t=${Date.now()}`, {
        cache: "no-store",
        headers: { "x-requested-with": "site-data-client" },
      });
      if (res.ok) {
        const data: PublicSiteData = await res.json();
        memoryCache = data;
        if (typeof data.revision === "number") {
          currentRevision = data.revision;
        }
        lastFetchTime = Date.now();
        preloadImages(data);
        listeners.forEach((fn) => {
          try {
            fn(data);
          } catch {}
        });
        return data;
      }
    } catch (e) {
      console.warn("Background site-data fetch warning:", e);
    } finally {
      if (latestRequestId === requestId) {
        inFlightPromise = null;
      }
    }
    return memoryCache;
  })();

  inFlightPromise = fetchPromise;

  if (memoryCache && !forceRefresh) {
    return memoryCache;
  }

  return fetchPromise;
}

async function checkRevisionAndRefresh() {
  if (typeof window === "undefined") return;
  try {
    const res = await fetch(`/api/public/site-data?check=1&t=${Date.now()}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data.revision === "number" && data.revision !== currentRevision) {
      await getPublicSiteData(true);
    }
  } catch {}
}

export function startLiveSync() {
  if (typeof window === "undefined" || liveSyncStarted) return;
  liveSyncStarted = true;

  // 1. Real-time Server-Sent Events stream for instant updates without reload
  if (typeof EventSource !== "undefined") {
    try {
      const eventSource = new EventSource("/api/public/events");
      eventSource.onopen = () => {
        sseHealthy = true;
      };
      eventSource.onmessage = (event) => {
        sseHealthy = true;
        try {
          const parsed = JSON.parse(event.data);
          if (typeof parsed.revision === "number") {
            if (currentRevision === null) {
              currentRevision = parsed.revision;
            } else if (parsed.revision !== currentRevision) {
              getPublicSiteData(true);
            }
          }
        } catch {}
      };
      eventSource.onerror = () => {
        sseHealthy = false;
      };
    } catch {
      sseHealthy = false;
    }
  }

  // 2. Refresh immediately when returning to the tab or focusing the window
  const handleVisibilityOrFocus = () => {
    if (document.visibilityState === "visible") {
      checkRevisionAndRefresh();
    }
  };
  window.addEventListener("focus", handleVisibilityOrFocus);
  document.addEventListener("visibilitychange", handleVisibilityOrFocus);

  // 3. Lightweight fallback check if SSE is temporarily unavailable
  window.setInterval(() => {
    if (!sseHealthy && document.visibilityState === "visible") {
      checkRevisionAndRefresh();
    }
  }, 3000);
}

export function subscribeSiteData(callback: (data: PublicSiteData) => void): () => void {
  startLiveSync();
  listeners.add(callback);
  if (memoryCache) {
    callback(memoryCache);
  }
  return () => {
    listeners.delete(callback);
  };
}

/**
 * Loads initial site data and keeps the caller subscribed to live Admin updates.
 */
export function observePublicSiteData(callback: (data: PublicSiteData) => void): () => void {
  const unsubscribe = subscribeSiteData(callback);
  getPublicSiteData().catch(() => {});
  return unsubscribe;
}
