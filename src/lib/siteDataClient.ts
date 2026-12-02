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
let checkInFlight = false;
const SYNC_CHANNEL_NAME = "sltc_isaca_live_sync";
const SYNC_STORAGE_KEY = "sltc_isaca_live_sync_ts";
const listeners = new Set<(data: PublicSiteData) => void>();

/**
 * Notifies any open public website tabs in the same browser immediately when Admin saves changes.
 */
export function broadcastSiteDataUpdate(): void {
  if (typeof window === "undefined") return;
  const ts = Date.now();
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.postMessage({ type: "site-updated", ts });
      channel.close();
    }
  } catch {}
  try {
    window.localStorage.setItem(SYNC_STORAGE_KEY, String(ts));
  } catch {}
}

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
  if (typeof window === "undefined" || checkInFlight) return;
  checkInFlight = true;
  try {
    const res = await fetch(`/api/public/site-data?check=1&t=${Date.now()}`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = await res.json();
    if (typeof data.revision === "number") {
      if (currentRevision === null) {
        currentRevision = data.revision;
      } else if (data.revision !== currentRevision) {
        await getPublicSiteData(true);
      }
    }
  } catch {} finally {
    checkInFlight = false;
  }
}

export function startLiveSync() {
  if (typeof window === "undefined" || liveSyncStarted) return;
  liveSyncStarted = true;

  // 1. Instant zero-delay same-browser sync when Admin saves in another tab
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event?.data?.type === "site-updated") {
          getPublicSiteData(true).catch(() => {});
        }
      };
    } catch {}
  }

  window.addEventListener("storage", (event) => {
    if (event.key === SYNC_STORAGE_KEY && event.newValue) {
      getPublicSiteData(true).catch(() => {});
    }
  });

  // 2. Real-time Server-Sent Events stream (instant on single-node servers & KV polling)
  if (typeof EventSource !== "undefined") {
    try {
      const eventSource = new EventSource("/api/public/events");
      eventSource.onmessage = (event) => {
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
    } catch {}
  }

  // 3. Refresh immediately when returning to the tab or focusing the window
  const handleVisibilityOrFocus = () => {
    if (document.visibilityState === "visible") {
      checkRevisionAndRefresh();
    }
  };
  window.addEventListener("focus", handleVisibilityOrFocus);
  document.addEventListener("visibilitychange", handleVisibilityOrFocus);

  // 4. Active cross-lambda polling for Vercel serverless (runs even when SSE is open because Lambdas don't share RAM)
  window.setInterval(() => {
    if (document.visibilityState === "visible") {
      checkRevisionAndRefresh();
    }
  }, 2500);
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
