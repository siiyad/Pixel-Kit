'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { LangChoice, StyleChoice } from '@/lib/utils';

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';
export type ThemeChoice = 'dark' | 'light';

interface PrefsContextValue {
  lang: LangChoice;
  style: StyleChoice;
  pm: PackageManager;
  theme: ThemeChoice;
  setLang: (lang: LangChoice) => void;
  setStyle: (style: StyleChoice) => void;
  setPm: (pm: PackageManager) => void;
  toggleTheme: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const PrefsContext = createContext<PrefsContextValue | null>(null);
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === 'pk-lang' || e.key === 'pk-style' || e.key === 'pk-pm' || e.key === 'pk-theme') cb();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

function readStored(key: string, allowed: string[], fallback: string): string {
  try {
    const val = window.localStorage.getItem(key);
    return val && allowed.includes(val) ? val : fallback;
  } catch {
    return fallback;
  }
}

function writeStored(key: string, val: string) {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // Ignore storage access errors in restricted modes
  }
  listeners.forEach((cb) => cb());
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(
    subscribe,
    () => readStored('pk-lang', ['JS', 'TS'], 'TS') as LangChoice,
    () => 'TS' as LangChoice
  );
  const style = useSyncExternalStore(
    subscribe,
    () => readStored('pk-style', ['CSS', 'TW'], 'TW') as StyleChoice,
    () => 'TW' as StyleChoice
  );
  const pm = useSyncExternalStore(
    subscribe,
    () => readStored('pk-pm', ['npm', 'pnpm', 'yarn', 'bun'], 'npm') as PackageManager,
    () => 'npm' as PackageManager
  );
  const theme = useSyncExternalStore(
    subscribe,
    () => readStored('pk-theme', ['dark', 'light'], 'dark') as ThemeChoice,
    () => 'dark' as ThemeChoice
  );
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const setLang = useCallback((next: LangChoice) => writeStored('pk-lang', next), []);
  const setStyle = useCallback((next: StyleChoice) => writeStored('pk-style', next), []);
  const setPm = useCallback((next: PackageManager) => writeStored('pk-pm', next), []);
  const toggleTheme = useCallback(() => {
    const current = readStored('pk-theme', ['dark', 'light'], 'dark') as ThemeChoice;
    writeStored('pk-theme', current === 'dark' ? 'light' : 'dark');
  }, []);

  return (
    <PrefsContext.Provider value={{ lang, style, pm, theme, setLang, setStyle, setPm, toggleTheme, searchOpen, setSearchOpen }}>
      {children}
    </PrefsContext.Provider>
  );
}

export function usePrefs(): PrefsContextValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error('usePrefs must be used inside PreferencesProvider');
  return ctx;
}
