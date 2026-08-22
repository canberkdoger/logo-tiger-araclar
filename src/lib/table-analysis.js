/**
 * Tek bir tablo icin analiz bilgileri (referans/enum/tarih/tutar alanlari,
 * zenginlestirilmis iliskiler, placeholder kullanimi).
 */

import { findTableByName, normalizeRelation, resolveSourceField } from './relationship-graph.js';

/** Sik kullanilan referans alani -> hedef tablo eslemesi */
const FOREIGN_KEY_TARGETS = {
  STOCKREF: 'LG_XXX_ITEMS',
  CLIENTREF: 'LG_XXX_CLCARD',
  ACCOUNTREF: 'LG_XXX_EMUHACC',
  CENTERREF: 'LG_XXX_EMCENTER',
  PROJECTREF: 'LG_XXX_PROJECT',
  PAYMENTREF: 'LG_XXX_PAYPLANS',
  UNITSETREF: 'LG_XXX_UNITSETF',
  QCCSETREF: 'LG_XXX_QCSET',
  STFICHEREF: 'LG_XXX_XX_STFICHE',
  INVREF: 'LG_XXX_XX_INVOICE',
  MARKREF: 'LG_XXX_MARK',
  SLSMANREF: 'LG_XXX_SLSMAN',
};

/**
 * Referans alan adindan hedef tabloyu tahmin eder
 * @param {string} fieldName - Alan adi
 * @returns {string|null}
 */
export function guessForeignKeyTarget(fieldName) {
  return FOREIGN_KEY_TARGETS[fieldName] || null;
}

/**
 * Placeholder kullanim ornegi olusturur
 * @param {Object} table - Tablo
 * @returns {{template: string, example: string, replacements: Array<Object>}}
 */
export function generatePlaceholderUsage(table) {
  let example = table.tableName;
  const replacements = [];

  if (table.placeholders?.includes('XXX')) {
    example = example.replace('XXX', '001');
    replacements.push({ placeholder: 'XXX', value: '001', description: 'Firma numarasi' });
  }
  if (table.placeholders?.includes('XX')) {
    example = example.replace('XX', '01');
    replacements.push({ placeholder: 'XX', value: '01', description: 'Donem numarasi' });
  }

  return { template: table.tableName, example, replacements };
}

/**
 * Tablonun iliskilerini hedef tablo bilgisi ve JOIN ifadesiyle zenginlestirir
 * @param {Object} table - Tablo
 * @param {Map<string, Object>} tableMap
 * @returns {Array<Object>}
 */
export function enrichRelations(table, tableMap) {
  return (table.relatedTables || []).map((raw) => {
    const rel = normalizeRelation(raw);
    const relatedTable = findTableByName(rel.table, tableMap);
    const sourceField = resolveSourceField(table, rel, tableMap);
    const targetName = relatedTable?.tableName || rel.table;

    return {
      table: targetName,
      field: sourceField,
      description: rel.description,
      exists: !!relatedTable,
      category: relatedTable?.category,
      displayName: relatedTable?.displayName,
      joinClause: sourceField ? `${table.tableName}.${sourceField} = ${targetName}.LOGICALREF` : null,
    };
  });
}

/**
 * Alan listesinden analiz ozeti cikarir
 * @param {Object} table - Tablo
 * @returns {Object}
 */
export function analyzeFields(table) {
  const fields = table.fields || [];

  return {
    primaryKey: fields.find((f) => f.isPrimaryKey)?.name || 'LOGICALREF',
    referenceFields: fields
      .filter((f) => f.name.endsWith('REF') || f.description?.includes('referans'))
      .map((f) => ({
        name: f.name,
        type: f.type,
        description: f.description,
        possibleTarget: guessForeignKeyTarget(f.name),
      })),
    enumFields: fields
      .filter((f) => f.values?.length > 0)
      .map((f) => ({ name: f.name, description: f.description, values: f.values })),
    dateFields: fields
      .filter((f) => f.name.includes('DATE') || f.type?.toLowerCase().includes('datetime'))
      .map((f) => f.name),
    amountFields: fields
      .filter((f) => f.name.includes('AMOUNT') || f.name.includes('TOTAL') || f.name.includes('PRICE'))
      .map((f) => f.name),
  };
}
