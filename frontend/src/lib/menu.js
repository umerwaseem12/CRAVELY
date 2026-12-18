import { api } from "./api";

const CACHE_KEY = "cravely_menu_cache_v1";
const TTL = 5 * 60 * 1000;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let cache = null;
let inflight = null;

export function isUuid(value) {
  return typeof value === "string" && UUID_RE.test(value);
}

function buildCache(at, items) {
  const byKey = {};
  const byId = {};
  items.forEach((it) => {
    byKey[`${it.name}|${Number(it.price)}`] = it;
    byId[it.id] = it;
  });
  return { at, items, byKey, byId };
}

function readCache() {
  if (cache && Date.now() - cache.at < TTL) return cache;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Date.now() - parsed.at < TTL && Array.isArray(parsed.items)) {
        cache = buildCache(parsed.at, parsed.items);
        return cache;
      }
    }
  } catch {
    /* storage can be blocked */
  }
  return null;
}

/** Loads the CRAVELY Kitchen menu once and caches it for fast repeat visits. */
export function loadBackendMenu() {
  const cached = readCache();
  if (cached) return Promise.resolve(cached);
  if (inflight) return inflight;

  inflight = api
    .get("/api/restaurants/cravely-kitchen/menu", { auth: false })
    .then((data) => {
      const items = data.items || data.menuItems || data || [];
      const list = Array.isArray(items) ? items : [];
      cache = buildCache(Date.now(), list);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ at: cache.at, items: list }));
      } catch {
        /* ignore quota errors */
      }
      return cache;
    })
    .finally(() => {
      inflight = null;
    });

  return inflight;
}

/** Finds the server menu item that matches a static showcase item. */
export async function resolveBackendItem(item) {
  if (!item) return null;
  try {
    const menu = await loadBackendMenu();
    if (isUuid(item.id) && menu.byId[item.id]) return menu.byId[item.id];
    return menu.byKey[`${item.name}|${Number(item.price)}`] || null;
  } catch {
    return null;
  }
}
