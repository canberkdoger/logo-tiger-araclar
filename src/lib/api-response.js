/**
 * API route'lari icin ortak yanit ve dogrulama yardimcilari.
 * Veri build sirasinda sabitlendigi icin basarili yanitlar CDN'de cache'lenir.
 * Next'e bagimli degildir (Web Response API); Node testlerinde de calisir.
 */

/** Basarili yanitlar: 1 gun edge cache, 7 gun stale-while-revalidate */
export const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
};

/**
 * Istemci hatasi (4xx) tasiyan hata sinifi
 */
export class ApiError extends Error {
  /**
   * @param {number} status - HTTP durum kodu
   * @param {string} message - Hata mesaji
   * @param {Object} [extra] - Yanita eklenecek ek alanlar
   */
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

/**
 * Basarili JSON yaniti (cache header'li)
 * @param {Object} data - Yanit govdesi
 * @returns {Response}
 */
export function jsonOk(data) {
  return Response.json({ success: true, ...data }, { headers: CACHE_HEADERS });
}

/**
 * Hata JSON yaniti (cache'lenmez)
 * @param {number} status - HTTP durum kodu
 * @param {string} message - Hata mesaji
 * @param {Object} [extra] - Ek alanlar
 * @returns {Response}
 */
export function jsonError(status, message, extra = {}) {
  return Response.json(
    { success: false, error: message, ...extra },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

/**
 * Route icindeki hatayi uygun HTTP yanitina cevirir
 * @param {Error} error - Yakalanan hata
 * @returns {Response}
 */
export function handleRouteError(error) {
  if (error instanceof ApiError) {
    return jsonError(error.status, error.message, error.extra);
  }
  console.error('API hatasi:', error);
  return jsonError(500, 'Sunucu hatasi / Internal server error');
}

/**
 * Tamsayi query parametresini dogrular ve sinirlar
 * @param {string|null} raw - Ham parametre degeri
 * @param {Object} options
 * @param {string} options.name - Parametre adi (hata mesaji icin)
 * @param {number} options.min - Alt sinir
 * @param {number} options.max - Ust sinir
 * @param {number} options.fallback - Parametre verilmediginde kullanilacak deger
 * @returns {number}
 * @throws {ApiError} Sayi degilse 400
 */
export function parseIntParam(raw, { name, min, max, fallback }) {
  if (raw === null || raw === undefined || raw === '') {
    return fallback;
  }
  if (!/^-?\d+$/.test(raw)) {
    throw new ApiError(400, `"${name}" parametresi tamsayi olmali (${min}-${max}) / must be an integer`);
  }
  const value = Number.parseInt(raw, 10);
  return Math.min(max, Math.max(min, value));
}

/**
 * Enum query parametresini dogrular
 * @param {string|null} raw - Ham deger
 * @param {Object} options
 * @param {string} options.name - Parametre adi
 * @param {string[]} options.allowed - Izin verilen degerler
 * @param {string} options.fallback - Varsayilan
 * @returns {string}
 * @throws {ApiError} Izin verilmeyen degerde 400
 */
export function parseEnumParam(raw, { name, allowed, fallback }) {
  if (raw === null || raw === undefined || raw === '') {
    return fallback;
  }
  if (!allowed.includes(raw)) {
    throw new ApiError(400, `"${name}" parametresi su degerlerden biri olmali: ${allowed.join(', ')}`);
  }
  return raw;
}

/**
 * Tablo adi parametresini dogrular (sadece harf, rakam, alt cizgi)
 * @param {string|null} raw - Ham deger
 * @returns {string}
 * @throws {ApiError} Gecersiz formatta 400
 */
export function parseTableNameParam(raw) {
  const value = (raw || '').trim();
  if (!/^[A-Za-z0-9_]{1,64}$/.test(value)) {
    throw new ApiError(400, 'Gecersiz tablo adi. Sadece harf, rakam ve alt cizgi kullanilabilir (en fazla 64 karakter).');
  }
  return value;
}

/**
 * Serbest metin query parametresini dogrular
 * @param {string|null} raw - Ham deger
 * @param {Object} options
 * @param {string} options.name - Parametre adi
 * @param {number} options.minLength - En az uzunluk
 * @param {number} options.maxLength - En fazla uzunluk
 * @returns {string} Kirpilmis deger
 * @throws {ApiError} Uzunluk disinda 400
 */
export function parseTextParam(raw, { name, minLength, maxLength }) {
  const value = (raw || '').trim();
  if (value.length < minLength) {
    throw new ApiError(400, `"${name}" parametresi en az ${minLength} karakter olmali. Kullanim: ?${name}=deger`);
  }
  if (value.length > maxLength) {
    throw new ApiError(400, `"${name}" parametresi en fazla ${maxLength} karakter olabilir.`);
  }
  return value;
}
