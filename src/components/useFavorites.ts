'use client';

import { useCallback, useSyncExternalStore } from 'react';

const COMP_KEY = 'pk-fav-components';
const SITE_KEY = 'pk-fav-websites';

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === COMP_KEY || e.key === SITE_KEY) cb();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

let cachedCompRaw = '';
let cachedCompArr: string[] = [];
let cachedSiteRaw = '';
let cachedSiteArr: string[] = [];

function readList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key) || '[]';
    if (key === COMP_KEY) {
      if (raw === cachedCompRaw) return cachedCompArr;
      cachedCompRaw = raw;
      const parsed = JSON.parse(raw);
      cachedCompArr = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
      return cachedCompArr;
    }
    if (raw === cachedSiteRaw) return cachedSiteArr;
    cachedSiteRaw = raw;
    const parsed = JSON.parse(raw);
    cachedSiteArr = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    return cachedSiteArr;
  } catch {
    return [];
  }
}

const EMPTY: string[] = [];

function toggleInStorage(key: string, id: string) {
  const current = readList(key);
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Ignore restricted storage
  }
  listeners.forEach((cb) => cb());
}

export function useFavoriteComponents() {
  const list = useSyncExternalStore(
    subscribe,
    () => readList(COMP_KEY),
    () => EMPTY
  );
  const toggle = useCallback((name: string) => toggleInStorage(COMP_KEY, name), []);
  const has = useCallback((name: string) => list.includes(name), [list]);
  return { favorites: list, toggle, has };
}

export function useFavoriteWebsites() {
  const list = useSyncExternalStore(
    subscribe,
    () => readList(SITE_KEY),
    () => EMPTY
  );
  const toggle = useCallback((slug: string) => toggleInStorage(SITE_KEY, slug), []);
  const has = useCallback((slug: string) => list.includes(slug), [list]);
  return { favorites: list, toggle, has };
}
