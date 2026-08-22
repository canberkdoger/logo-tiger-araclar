/**
 * Tablo iliski grafigi yardimcilari.
 * relatedTables verisi bazi tablolarda string, bazilarinda obje dizisi olabilir;
 * tablo adlari XXX/XX placeholder'li veya kisaltilmis yazilmis olabilir.
 */

/**
 * Tablo adini karsilastirma icin normalize eder (LG_ oneki ve placeholder'lar atilir)
 * @param {string} name - Tablo adi
 * @returns {string}
 */
export function normalizeTableName(name) {
  return String(name || '').replace(/^LG_/, '').replace(/XXX/g, '').replace(/XX/g, '');
}

/**
 * relatedTables elemanini {table, field, description} formuna getirir
 * @param {string|Object} rel - Iliski (string veya obje)
 * @returns {{table: string, field: string|null, description: string|null}}
 */
export function normalizeRelation(rel) {
  if (typeof rel === 'string') {
    return { table: rel, field: null, description: null };
  }
  // Bazi eski kayitlarda anahtar "tableName" olarak yazilmis olabilir
  const table = rel?.table || rel?.tableName || '';
  return { table, field: rel?.field || null, description: rel?.description || null };
}

/**
 * Tabloyu tam ad, normalize ad veya sonek eslesmesiyle bulur
 * @param {string} name - Aranan tablo adi (kisaltilmis olabilir)
 * @param {Map<string, Object>} tableMap - tableName -> tablo
 * @returns {Object|null}
 */
export function findTableByName(name, tableMap) {
  if (!name) return null;
  const exact = tableMap.get(name);
  if (exact) return exact;

  const normalizedTarget = normalizeTableName(name);
  for (const [candidateName, table] of tableMap) {
    const normalizedCandidate = normalizeTableName(candidateName);
    if (
      normalizedCandidate === normalizedTarget ||
      normalizedCandidate.endsWith(normalizedTarget) ||
      normalizedTarget.endsWith(normalizedCandidate)
    ) {
      return table;
    }
  }
  return null;
}

/**
 * Iliski alani mevcut tabloda tanimli degilse hedef tablonun relatedTables'inda
 * ters yonden arar.
 * @param {string} currentTableName - Mevcut tablo adi
 * @param {string} targetTableName - Hedef tablo adi
 * @param {Map<string, Object>} tableMap - tableName -> tablo
 * @returns {string|null} Alan adi
 */
export function findFieldFromReverse(currentTableName, targetTableName, tableMap) {
  const targetTable = findTableByName(targetTableName, tableMap);
  if (!targetTable?.relatedTables) return null;

  const normalizedCurrent = normalizeTableName(currentTableName);
  const reverse = targetTable.relatedTables
    .map(normalizeRelation)
    .find(({ table }) => {
      const normalizedR = normalizeTableName(table);
      return (
        table === currentTableName ||
        normalizedR === normalizedCurrent ||
        normalizedR.endsWith(normalizedCurrent) ||
        normalizedCurrent.endsWith(normalizedR)
      );
    });

  return reverse?.field || null;
}

/**
 * Bir iliskinin kaynak alanini (dogrudan veya ters yonden) cozer
 * @param {Object} table - Kaynak tablo
 * @param {{table: string, field: string|null}} rel - Normalize iliski
 * @param {Map<string, Object>} tableMap
 * @returns {string|null}
 */
export function resolveSourceField(table, rel, tableMap) {
  return rel.field || findFieldFromReverse(table.tableName, rel.table, tableMap);
}

/**
 * Iliski agacini olusturur (recursive)
 * @param {Object} table - Kok tablo
 * @param {Map<string, Object>} tableMap
 * @param {number} depth - Derinlik (1-3)
 * @param {Set<string>} [visited] - Dongu korumasi
 * @returns {Array<Object>}
 */
export function buildRelationshipTree(table, tableMap, depth, visited = new Set()) {
  if (depth <= 0 || visited.has(table.tableName)) {
    return [];
  }
  visited.add(table.tableName);

  return (table.relatedTables || []).map((raw) => {
    const rel = normalizeRelation(raw);
    const targetTable = findTableByName(rel.table, tableMap);
    const sourceField = resolveSourceField(table, rel, tableMap);
    const targetName = targetTable?.tableName || rel.table;

    return {
      targetTable: targetName,
      targetDisplayName: targetTable?.displayName || rel.table,
      sourceField,
      targetField: 'LOGICALREF',
      description: rel.description,
      joinClause: sourceField ? `${table.tableName}.${sourceField} = ${targetName}.LOGICALREF` : null,
      targetExists: !!targetTable,
      children:
        targetTable && depth > 1
          ? buildRelationshipTree(targetTable, tableMap, depth - 1, new Set(visited))
          : [],
    };
  });
}

/** Hedef tabloda SELECT icin onerilen alanlar */
const USEFUL_FIELD_NAMES = new Set(['CODE', 'NAME', 'SPECODE', 'CYPHCODE']);

/**
 * JOIN onerileri olusturur
 * @param {Object} table - Kaynak tablo
 * @param {Map<string, Object>} tableMap
 * @returns {Array<Object>}
 */
export function generateJoinSuggestions(table, tableMap) {
  const suggestions = [];

  for (const raw of table.relatedTables || []) {
    const rel = normalizeRelation(raw);
    const targetTable = findTableByName(rel.table, tableMap);
    if (!targetTable) continue;

    const sourceField = resolveSourceField(table, rel, tableMap);
    const usefulFields = (targetTable.fields || [])
      .filter((f) => {
        const name = f.name.toUpperCase();
        return USEFUL_FIELD_NAMES.has(name) || name.includes('DEFINITION');
      })
      .map((f) => ({ name: f.name, displayName: f.displayName, dataType: f.dataType }));

    suggestions.push({
      targetTable: targetTable.tableName,
      targetDisplayName: targetTable.displayName,
      sourceField,
      description: rel.description,
      recommendedJoinType: 'LEFT',
      usefulFieldsToSelect: usefulFields,
      sampleJoin: sourceField
        ? {
            type: 'LEFT JOIN',
            clause: `${targetTable.tableName} ON ${table.tableName}.${sourceField} = ${targetTable.tableName}.LOGICALREF`,
          }
        : null,
    });
  }

  return suggestions;
}

/**
 * Ornek SQL sorgulari olusturur
 * @param {Object} table - Kaynak tablo
 * @param {Array<Object>} relationships - buildRelationshipTree ciktisi
 * @returns {Array<{description: string, sql: string}>}
 */
export function generateSqlExamples(table, relationships) {
  const examples = [
    { description: "Temel sorgu (JOIN'siz)", sql: `SELECT *\nFROM ${table.tableName}\nWHERE 1=1` },
  ];

  const top = relationships.slice(0, 3);
  for (const rel of top) {
    examples.push({
      description: `${rel.description || rel.targetTable} ile birlikte`,
      sql: `SELECT t.*, r.*\nFROM ${table.tableName} t\nLEFT JOIN ${rel.targetTable} r ON t.${rel.sourceField} = r.LOGICALREF\nWHERE 1=1`,
    });
  }

  if (relationships.length >= 2) {
    const joinClauses = top.map((rel, idx) => {
      const alias = String.fromCharCode(98 + idx); // b, c, d
      return `LEFT JOIN ${rel.targetTable} ${alias} ON a.${rel.sourceField} = ${alias}.LOGICALREF`;
    });
    examples.push({
      description: 'Coklu JOIN ornegi',
      sql: `SELECT a.*\nFROM ${table.tableName} a\n${joinClauses.join('\n')}\nWHERE 1=1`,
    });
  }

  return examples;
}

/**
 * Tum tablolarin iliskilerini ozet liste olarak doner
 * @param {Array<Object>} tables - Tum tablolar
 * @param {Map<string, Object>} tableMap
 * @returns {Array<Object>}
 */
export function summarizeAllRelationships(tables, tableMap) {
  return tables
    .filter((table) => table.relatedTables?.length > 0)
    .map((table) => ({
      sourceTable: table.tableName,
      sourceDisplayName: table.displayName,
      relations: table.relatedTables.map((raw) => {
        const rel = normalizeRelation(raw);
        return {
          targetTable: rel.table,
          sourceField: resolveSourceField(table, rel, tableMap),
          targetField: 'LOGICALREF',
          description: rel.description,
          joinType: 'LEFT',
        };
      }),
    }));
}
