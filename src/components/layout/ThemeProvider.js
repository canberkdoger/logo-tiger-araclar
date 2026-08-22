'use client';

import { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from 'react';

const THEME_KEY = 'theme';
const THEME_EVENT = 'themechange';

const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {},
});

/**
 * Aktif temayi ve degistirme fonksiyonunu dondurur
 * @returns {{theme: string, toggleTheme: Function}}
 */
export function useTheme() {
  return useContext(ThemeContext);
}

/**
 * Tarayicidaki guncel temayi okur (localStorage, yoksa sistem tercihi)
 * @returns {'light'|'dark'}
 */
function getSnapshot() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // localStorage kapali olabilir
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Sunucu/hydration snapshot'i (layout'taki inline script gercek temayi zaten uygular)
 * @returns {'light'}
 */
function getServerSnapshot() {
  return 'light';
}

/**
 * Tema degisikliklerine abone olur
 * @param {Function} callback
 * @returns {Function} Abonelikten cikma
 */
function subscribe(callback) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener('storage', callback);
  media.addEventListener('change', callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener('storage', callback);
    media.removeEventListener('change', callback);
  };
}

/**
 * Tema saglayicisi. Ilk boyamada tema, layout.js'deki inline script ile
 * data-theme olarak uygulanir; burada sadece React tarafi senkron tutulur.
 * @param {Object} props
 * @param {import('react').ReactNode} props.children
 */
export default function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleTheme = useCallback(() => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    try {
      localStorage.setItem(THEME_KEY, newTheme);
    } catch {
      // localStorage kapali olabilir
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, [theme]);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
