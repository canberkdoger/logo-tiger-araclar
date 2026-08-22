/**
 * Logo Tiger SQL Helper - Join Suggester
 * Tablolar arasi iliski onerisi.
 * relatedTables string veya obje olabilir; tablo adlari kisaltilmis
 * (ornek: "CLCARD" -> LG_XXX_CLCARD) yazilmis olabilir.
 */

import { normalizeRelation, normalizeTableName } from './relationship-graph.js';

/**
 * Iliskideki tablo adinin verilen tabloyu isaret edip etmedigini kontrol eder
 * @param {string} relTableName - relatedTables icindeki ad (kisaltilmis olabilir)
 * @param {string} tableName - Karsilastirilacak gercek tablo adi
 * @returns {boolean}
 */
export function relationMatchesTable(relTableName, tableName) {
  if (!relTableName || !tableName) return false;
  if (relTableName === tableName) return true;
  const a = normalizeTableName(relTableName);
  const b = normalizeTableName(tableName);
  return a === b || a.endsWith(b) || b.endsWith(a);
}

/**
 * Iki tablo arasindaki olasi JOIN'leri onerir
 * @param {Object} sourceTable - Kaynak tablo (relatedTables iceren)
 * @param {Object} targetTable - Hedef tablo
 * @returns {Array} Onerilen JOIN'ler
 */
export function suggestJoins(sourceTable, targetTable) {
  const suggestions = [];

  if (!sourceTable?.relatedTables || !targetTable?.tableName) {
    return suggestions;
  }

  // Kaynak tablonun relatedTables'inda hedef tabloyu ara (dogrudan iliski)
  for (const raw of sourceTable.relatedTables) {
    const rel = normalizeRelation(raw);
    if (relationMatchesTable(rel.table, targetTable.tableName)) {
      suggestions.push({
        sourceTable: sourceTable.tableName,
        sourceField: rel.field,
        targetTable: targetTable.tableName,
        targetField: 'LOGICALREF',
        description: rel.description,
        direction: 'forward',
      });
    }
  }

  // Hedef tablonun relatedTables'inda kaynak tabloyu ara (ters iliski)
  for (const raw of targetTable.relatedTables || []) {
    const rel = normalizeRelation(raw);
    if (relationMatchesTable(rel.table, sourceTable.tableName)) {
      suggestions.push({
        sourceTable: sourceTable.tableName,
        sourceField: 'LOGICALREF',
        targetTable: targetTable.tableName,
        targetField: rel.field,
        description: rel.description,
        direction: 'reverse',
      });
    }
  }

  return suggestions;
}

/**
 * Tum secili tablolar arasindaki olasi JOIN'leri bulur
 * @param {Object} mainTable - Ana tablo
 * @param {Array} joinedTables - Eklenen tablolar
 * @returns {Array} Tum onerilen JOIN'ler
 */
export function findAllJoinSuggestions(mainTable, joinedTables) {
  const allSuggestions = [];

  if (!mainTable || !joinedTables?.length) {
    return allSuggestions;
  }

  for (const joinedTable of joinedTables) {
    allSuggestions.push({
      targetTable: joinedTable.tableName,
      suggestions: suggestJoins(mainTable, joinedTable),
    });
  }

  for (let i = 0; i < joinedTables.length; i++) {
    for (let j = i + 1; j < joinedTables.length; j++) {
      const suggestions = suggestJoins(joinedTables[i], joinedTables[j]);
      if (suggestions.length > 0) {
        allSuggestions.push({
          sourceTable: joinedTables[i].tableName,
          targetTable: joinedTables[j].tableName,
          suggestions,
        });
      }
    }
  }

  return allSuggestions;
}

/**
 * En iyi JOIN onerisini dondurur (dogrudan iliski tercih edilir)
 * @param {Object} sourceTable - Kaynak tablo
 * @param {Object} targetTable - Hedef tablo
 * @returns {Object|null} En iyi oneri veya null
 */
export function getBestJoinSuggestion(sourceTable, targetTable) {
  const suggestions = suggestJoins(sourceTable, targetTable);
  if (suggestions.length === 0) {
    return null;
  }
  return suggestions.find((s) => s.direction === 'forward') || suggestions[0];
}

/**
 * Tablonun iliskili oldugu tum tablolari listeler (tekrarsiz)
 * @param {Object} table - Tablo objesi
 * @returns {Array<string>} Iliskili tablo isimleri
 */
export function getRelatedTableNames(table) {
  if (!table?.relatedTables) {
    return [];
  }
  return [...new Set(table.relatedTables.map((rel) => normalizeRelation(rel).table).filter(Boolean))];
}

/**
 * Iki tablo arasinda iliski var mi kontrol eder
 * @param {Object} table1 - Birinci tablo
 * @param {Object} table2 - Ikinci tablo
 * @returns {boolean}
 */
export function hasRelation(table1, table2) {
  return suggestJoins(table1, table2).length > 0;
}
