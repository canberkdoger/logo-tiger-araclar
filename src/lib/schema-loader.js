/**
 * Logo Tiger SQL Helper - Schema Loader
 * Tablo semalarini build sirasinda olusturulan tek bundle dosyasindan yukler.
 *
 * tables-bundle.json, scripts/build-tables.js tarafindan
 * src/data/tables/*.json dosyalarindan uretilir (predev / prebuild).
 */

import schema from '@/data/schema.json';
import tablesBundle from '@/data/tables-bundle.json';

// tableName -> tablo objesi (hizli erisim icin)
const tablesByName = new Map(tablesBundle.map((table) => [table.tableName, table]));

/**
 * Tum kategorileri getirir
 * @returns {Array} Kategori listesi
 */
export function getCategories() {
  return schema.categories;
}

/**
 * Belirli bir kategoriyi getirir
 * @param {string} categoryId - Kategori ID
 * @returns {Object|null} Kategori objesi
 */
export function getCategoryById(categoryId) {
  return schema.categories.find((cat) => cat.id === categoryId) || null;
}

/**
 * Placeholder bilgilerini getirir
 * @returns {Object} Placeholder tanimlari
 */
export function getPlaceholders() {
  return schema.placeholders;
}

/**
 * Mevcut tablo isimlerini getirir
 * @returns {Array<string>} Tablo isimleri
 */
export function getAvailableTableNames() {
  return tablesBundle.map((table) => table.tableName);
}

/**
 * Belirli bir tabloyu getirir.
 * Geriye uyumluluk icin async imzasi korunmustur.
 * @param {string} tableName - Tablo adi (ornek: LG_XXX_CLCARD)
 * @returns {Promise<Object|null>} Tablo verisi
 */
export async function loadTable(tableName) {
  const table = tablesByName.get(tableName);
  if (!table) {
    console.warn(`Tablo bulunamadi: ${tableName}`);
    return null;
  }
  return table;
}

/**
 * Tum tablolari senkron getirir (istemci bilesenlerinde ilk render icin)
 * @returns {Array} Tum tablolar
 */
export function getAllTables() {
  return tablesBundle;
}

/**
 * Tum tablolari getirir.
 * Geriye uyumluluk icin async imzasi korunmustur.
 * @returns {Promise<Array>} Tum tablolar
 */
export async function loadAllTables() {
  return tablesBundle;
}

/**
 * Kategoriye gore tablolari getirir
 * @param {string} categoryId - Kategori ID
 * @returns {Promise<Array>} Kategorideki tablolar
 */
export async function getTablesByCategory(categoryId) {
  return tablesBundle.filter((table) => table.category === categoryId);
}

/**
 * Schema versiyonunu getirir
 * @returns {string} Versiyon
 */
export function getSchemaVersion() {
  return schema.version;
}

/**
 * Son guncelleme tarihini getirir
 * @returns {string} Tarih
 */
export function getLastUpdated() {
  return schema.lastUpdated;
}
