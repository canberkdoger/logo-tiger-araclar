/**
 * Logo Tiger SQL Helper - Alias Generator
 * Tablo isimlerinden SQL alias uretme (QueryBuilder ve JoinBuilder ortak kullanir)
 */

/**
 * Tablo isiminden benzersiz alias olusturur
 * Ornek: LG_XXX_XX_INVOICE -> INVOICE, LG_XXX_ITEMS_XX -> ITEMS
 * @param {string} tableName - Tablo adi
 * @param {Array<string>} existingAliases - Mevcut alias'lar (benzersizlik icin)
 * @returns {string} Benzersiz alias
 */
export function generateAlias(tableName, existingAliases = []) {
  const parts = tableName.split('_');
  let baseAlias = parts[parts.length - 1];

  if (baseAlias === 'XX' || baseAlias === 'XXX') {
    baseAlias = parts[parts.length - 2] || baseAlias;
  }

  // Benzersiz alias olustur
  let alias = baseAlias;
  let counter = 2;
  while (existingAliases.includes(alias)) {
    alias = `${baseAlias}${counter}`;
    counter++;
  }

  return alias;
}
