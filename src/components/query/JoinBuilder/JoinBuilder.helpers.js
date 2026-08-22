/**
 * JoinBuilder yardimci fonksiyonlari (saf, state'siz)
 * Oneri listesi, tablo filtreleme ve yeni JOIN kaydi olusturma
 */

import { generateAlias } from '@/lib/alias-generator';
import { getBestJoinSuggestion } from '@/lib/join-suggester';

/**
 * Ana tablonun relatedTables bilgisinden onerilen tablo listesi uretir
 * @param {Object|null} mainTable - Ana tablo
 * @returns {Array} [{tableName, sourceField, targetField, description}]
 */
export function getSuggestedTablesInfo(mainTable) {
  if (!mainTable || !mainTable.relatedTables) return [];
  return mainTable.relatedTables.map(rel => ({
    tableName: rel.table,
    sourceField: rel.field,
    targetField: 'LOGICALREF',
    description: rel.description
  }));
}

/**
 * Secilebilir tablolari filtreler: ana tablo ve eklenmis tablolar haric,
 * arama yoksa onerilenler one alinir, en fazla 50 sonuc doner
 * @param {Object} params
 * @param {Array} params.allTables - Tum tablolar
 * @param {Object|null} params.mainTable - Ana tablo
 * @param {Array} params.joinedTables - Eklenmis tablolar
 * @param {string} params.searchTerm - Arama terimi
 * @param {Array<string>} params.suggestedTableNames - Onerilen tablo adlari
 * @returns {Array} Filtrelenmis tablolar
 */
export function filterAvailableTables({ allTables, mainTable, joinedTables, searchTerm, suggestedTableNames }) {
  if (!allTables.length) return [];

  // Zaten eklenmis tablolari cikar
  const joinedTableNames = joinedTables.map(jt => jt.table.tableName);
  const available = allTables.filter(t =>
    t.tableName !== mainTable?.tableName &&
    !joinedTableNames.includes(t.tableName)
  );

  if (!searchTerm) {
    // Arama yoksa onerilen tablolari one koy
    const suggested = available.filter(t => suggestedTableNames.includes(t.tableName));
    const others = available.filter(t => !suggestedTableNames.includes(t.tableName));
    return [...suggested, ...others].slice(0, 50);
  }

  const term = searchTerm.toLowerCase();
  return available.filter(t =>
    t.tableName.toLowerCase().includes(term) ||
    t.displayName?.toLowerCase().includes(term)
  ).slice(0, 50);
}

/**
 * Yeni JOIN'li tablo kaydi olusturur (benzersiz alias + otomatik JOIN onerisi)
 * Oneri yoksa LOGICALREF = LOGICALREF varsayilani kullanilir
 * @param {Object} mainTable - Ana tablo
 * @param {Object} table - Eklenecek tablo
 * @param {Array} joinedTables - Mevcut eklenmis tablolar
 * @returns {Object} {id, table, alias, joinConfig}
 */
export function createJoinedTable(mainTable, table, joinedTables) {
  // Mevcut alias'lari topla
  const existingAliases = [
    generateAlias(mainTable.tableName, []),
    ...joinedTables.map(jt => jt.alias)
  ];

  // Yeni tablo icin benzersiz alias olustur
  const newAlias = generateAlias(table.tableName, existingAliases);
  const mainAlias = generateAlias(mainTable.tableName, []);

  // Otomatik JOIN onerisi bul
  const suggestion = getBestJoinSuggestion(mainTable, table);

  return {
    id: Date.now(),
    table,
    alias: newAlias,
    joinConfig: suggestion ? {
      type: 'INNER',
      leftTable: mainTable.tableName,
      leftAlias: mainAlias,
      leftField: suggestion.sourceField,
      rightTable: table.tableName,
      rightAlias: newAlias,
      rightField: suggestion.targetField,
      autoSuggested: true,
      description: suggestion.description
    } : {
      type: 'INNER',
      leftTable: mainTable.tableName,
      leftAlias: mainAlias,
      leftField: 'LOGICALREF',
      rightTable: table.tableName,
      rightAlias: newAlias,
      rightField: 'LOGICALREF',
      autoSuggested: false
    }
  };
}
