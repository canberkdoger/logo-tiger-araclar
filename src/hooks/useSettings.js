'use client';

import { useSyncExternalStore } from 'react';
import { SETTINGS_CHANGE_EVENT, SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS, loadSettings } from '@/lib/placeholder-resolver';

// Snapshot referansi stabil kalsin diye ham string'e gore cache'lenir
let cachedRaw = null;
let cachedSettings = DEFAULT_SETTINGS;

/**
 * localStorage'daki guncel ayarlari (stabil referansla) dondurur
 * @returns {{firmNo: string, periodNo: string}}
 */
function getSnapshot() {
  let raw = null;
  try {
    raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedSettings = loadSettings();
  }
  return cachedSettings;
}

/**
 * Sunucu render'i ve hydration sirasinda kullanilan snapshot
 * @returns {{firmNo: string, periodNo: string}}
 */
function getServerSnapshot() {
  return DEFAULT_SETTINGS;
}

/**
 * Ayar degisikliklerine abone olur (ayni sekme: ozel event, diger sekmeler: storage)
 * @param {Function} callback - Degisiklikte cagrilir
 * @returns {Function} Abonelikten cikma
 */
function subscribe(callback) {
  window.addEventListener(SETTINGS_CHANGE_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(SETTINGS_CHANGE_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

/**
 * Firma/donem ayarlarini localStorage ile senkron tutan hook.
 * Sunucuda ve hydration'da varsayilanlari, sonra kayitli degeri dondurur;
 * saveSettings() cagrildiginda tum kullanicilar otomatik guncellenir.
 * @returns {{firmNo: string, periodNo: string}}
 */
export function useSettings() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
