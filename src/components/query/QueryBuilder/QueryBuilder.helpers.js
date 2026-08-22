/**
 * QueryBuilder yardimci fonksiyonlari (saf, state'siz)
 * Alan birlestirme, gruplama, filtreleme ve SQL uretimi
 */

import { buildSelectQuery } from '@/lib/query-builder';
import { resolveTableName } from '@/lib/placeholder-resolver';

/**
 * Ana tablo ve JOIN'li tablolarin alanlarini tek listede birlestirir
 * @param {Object|null} table - Ana tablo
 * @param {string} mainAlias - Ana tablo alias'i
 * @param {Array} joinedTables - Eklenmis tablolar [{id, table, alias, joinConfig}]
 * @returns {Array} tableName, tableAlias, fullName, isMainTable ile zenginlestirilmis alanlar
 */
export function collectAllFields(table, mainAlias, joinedTables) {
  if (!table) return [];

  const fields = [];

  // Ana tablo alanlari
  if (table.fields) {
    for (const field of table.fields) {
      fields.push({
        ...field,
        tableName: table.tableName,
        tableAlias: mainAlias,
        fullName: `${mainAlias}.${field.name}`,
        isMainTable: true
      });
    }
  }

  // Eklenmis tablo alanlari
  for (const jt of joinedTables) {
    if (jt.table.fields) {
      for (const field of jt.table.fields) {
        fields.push({
          ...field,
          tableName: jt.table.tableName,
          tableAlias: jt.alias,
          fullName: `${jt.alias}.${field.name}`,
          isMainTable: false
        });
      }
    }
  }

  return fields;
}

/**
 * Eklenmis tablolardan buildSelectQuery icin JOIN config'leri olusturur
 * @param {Array} joinedTables - Eklenmis tablolar
 * @param {Object} settings - Placeholder ayarlari {firmNo, periodNo}
 * @returns {Array} JOIN config listesi
 */
export function buildJoinConfigs(joinedTables, settings) {
  return joinedTables.map(jt => ({
    type: jt.joinConfig.type,
    table: resolveTableName(jt.table.tableName, settings.firmNo, settings.periodNo),
    tableAlias: jt.alias,
    leftTable: resolveTableName(jt.joinConfig.leftTable, settings.firmNo, settings.periodNo),
    leftAlias: jt.joinConfig.leftAlias,
    leftField: jt.joinConfig.leftField,
    rightTable: resolveTableName(jt.joinConfig.rightTable, settings.firmNo, settings.periodNo),
    rightAlias: jt.alias,
    rightField: jt.joinConfig.rightField
  }));
}

/**
 * Tablolari alias'a gore gruplar (alan secici dropdown icin, benzersiz id ile)
 * @param {Object|null} table - Ana tablo
 * @param {string} mainAlias - Ana tablo alias'i
 * @param {Array} joinedTables - Eklenmis tablolar
 * @returns {Array} [{id, tableName, alias, displayName, fields, isMainTable}]
 */
export function groupFieldsByTable(table, mainAlias, joinedTables) {
  const groups = [];

  if (table?.fields) {
    groups.push({
      id: 'main',
      tableName: table.tableName,
      alias: mainAlias,
      displayName: table.displayName,
      fields: table.fields,
      isMainTable: true
    });
  }

  for (const jt of joinedTables) {
    groups.push({
      id: jt.id,
      tableName: jt.table.tableName,
      alias: jt.alias,
      displayName: jt.table.displayName,
      fields: jt.table.fields || [],
      isMainTable: false
    });
  }

  return groups;
}

/**
 * Benzersiz tablo listesi cikarir (WHERE ve ORDER BY dropdown'lari icin)
 * @param {Array} allFields - collectAllFields ciktisi
 * @returns {Array} [{alias, tableName, isMainTable}]
 */
export function getUniqueTables(allFields) {
  const tableMap = new Map();
  for (const field of allFields) {
    if (field.tableAlias && !tableMap.has(field.tableAlias)) {
      tableMap.set(field.tableAlias, {
        alias: field.tableAlias,
        tableName: field.tableName,
        isMainTable: field.isMainTable
      });
    }
  }
  return Array.from(tableMap.values());
}

/**
 * Alanlari alfabetik siralar ve arama terimine gore filtreler
 * (ad, tip, aciklama ve enum degerlerde arar)
 * @param {Array|undefined} fields - Tablo alanlari
 * @param {string} searchTerm - Arama terimi
 * @returns {Array} Filtrelenmis ve sirali alanlar
 */
export function filterAndSortFields(fields, searchTerm) {
  if (!fields) return [];

  let result = [...fields];

  // Alfabetik siralama (A-Z)
  result.sort((a, b) => a.name.localeCompare(b.name));

  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    result = result.filter(f => {
      if (f.name.toLowerCase().includes(term)) return true;
      if (f.type?.toLowerCase().includes(term)) return true;
      if (f.description?.toLowerCase().includes(term)) return true;
      if (f.values?.some(v =>
        v.label?.toLowerCase().includes(term) ||
        String(v.value).includes(term)
      )) return true;
      return false;
    });
  }

  return result;
}

/**
 * Secili alanlari SELECT listesine cevirir (alias varsa AS [...] ile)
 * @param {Array} selectedFields - [{id, fullName, alias}]
 * @returns {Array<string>} SELECT ifadeleri (bos ise ['*'])
 */
export function formatSelectFields(selectedFields) {
  if (selectedFields.length === 0) return ['*'];
  return selectedFields.map(f => {
    if (f.alias && f.alias.trim()) {
      return `${f.fullName} AS [${f.alias.trim()}]`;
    }
    return f.fullName;
  });
}

/**
 * Kosul/siralama ogesinin field'ini tableAlias.field formatina cevirir
 * @param {Object} item - {tableAlias, field, ...}
 * @returns {Object} field'i nitelenmis kopya
 */
function qualifyField(item) {
  return {
    ...item,
    field: item.tableAlias ? `${item.tableAlias}.${item.field}` : item.field
  };
}

/**
 * Builder state'inden SQL sorgusunu uretir
 * @param {Object} params
 * @param {Object|null} params.table - Ana tablo
 * @param {string} params.resolvedTableName - Placeholder'lari cozulmus tablo adi
 * @param {string} params.mainAlias - Ana tablo alias'i
 * @param {Array} params.selectedFields - Secili alanlar
 * @param {Array} params.joins - buildJoinConfigs ciktisi
 * @param {Array} params.whereConditions - WHERE kosullari
 * @param {Array} params.orderBy - ORDER BY ogeleri
 * @param {string} params.limit - TOP degeri (string, bos olabilir)
 * @param {boolean} params.distinct - DISTINCT
 * @returns {string} SQL sorgusu
 */
export function buildSql({
  table, resolvedTableName, mainAlias, selectedFields,
  joins, whereConditions, orderBy, limit, distinct
}) {
  if (!table) return '';

  const processedWhere = whereConditions
    .filter(c => c.field && c.operator)
    .map(qualifyField);

  const processedOrderBy = orderBy
    .filter(o => o.field)
    .map(qualifyField);

  return buildSelectQuery({
    tableName: resolvedTableName,
    tableAlias: mainAlias,
    fields: formatSelectFields(selectedFields),
    joins,
    where: processedWhere,
    orderBy: processedOrderBy,
    limit: limit ? parseInt(limit) : null,
    distinct
  });
}
