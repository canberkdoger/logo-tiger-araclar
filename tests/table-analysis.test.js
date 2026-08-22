import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  guessForeignKeyTarget,
  generatePlaceholderUsage,
  enrichRelations,
  analyzeFields,
} from '../src/lib/table-analysis.js';

/**
 * Tablo listesinden tableName -> tablo Map'i olusturur
 * @param {Array<Object>} tables
 * @returns {Map<string, Object>}
 */
function toMap(tables) {
  return new Map(tables.map((t) => [t.tableName, t]));
}

describe('guessForeignKeyTarget', () => {
  it('bilinen referanslari esler, bilinmeyende null doner', () => {
    assert.equal(guessForeignKeyTarget('STOCKREF'), 'LG_XXX_ITEMS');
    assert.equal(guessForeignKeyTarget('CLIENTREF'), 'LG_XXX_CLCARD');
    assert.equal(guessForeignKeyTarget('FOOREF'), null);
  });
});

describe('generatePlaceholderUsage', () => {
  it('XXX ve XX icin ornek uretir', () => {
    const usage = generatePlaceholderUsage({ tableName: 'LG_XXX_XX_STLINE', placeholders: ['XXX', 'XX'] });
    assert.equal(usage.example, 'LG_001_01_STLINE');
    assert.equal(usage.replacements.length, 2);
  });

  it('sadece XXX olan tabloda XX dokunulmaz', () => {
    const usage = generatePlaceholderUsage({ tableName: 'LG_XXX_ITEMS', placeholders: ['XXX'] });
    assert.equal(usage.example, 'LG_001_ITEMS');
    assert.equal(usage.replacements.length, 1);
  });

  it('placeholder olmayan tabloda ad aynen kalir', () => {
    const usage = generatePlaceholderUsage({ tableName: 'L_CAPIDOC' });
    assert.equal(usage.example, 'L_CAPIDOC');
    assert.deepEqual(usage.replacements, []);
  });
});

describe('enrichRelations', () => {
  const items = { tableName: 'LG_XXX_ITEMS', displayName: 'Malzeme', category: 'Stok',
    relatedTables: [{ table: 'LG_XXX_XX_STLINE', field: 'STOCKREF' }] };
  const stline = { tableName: 'LG_XXX_XX_STLINE', displayName: 'Stok Satir', category: 'Stok',
    relatedTables: ['ITEMS', { table: 'LG_XXX_YOK' }] };
  const map = toMap([items, stline]);

  it('string iliskide hedefi sonekle bulur ve alani ters yonden cozer', () => {
    const [rel] = enrichRelations(stline, map);
    assert.equal(rel.table, 'LG_XXX_ITEMS');
    assert.equal(rel.exists, true);
    assert.equal(rel.field, 'STOCKREF');
    assert.equal(rel.joinClause, 'LG_XXX_XX_STLINE.STOCKREF = LG_XXX_ITEMS.LOGICALREF');
  });

  it('bulunamayan hedefte exists:false ve joinClause:null doner', () => {
    const [, rel] = enrichRelations(stline, map);
    assert.equal(rel.exists, false);
    assert.equal(rel.joinClause, null);
  });
});

describe('analyzeFields', () => {
  it('referans, enum, tarih ve tutar alanlarini siniflar', () => {
    const table = { fields: [
      { name: 'LOGICALREF', type: 'int', isPrimaryKey: true },
      { name: 'STOCKREF', type: 'int' },
      { name: 'DATE_', type: 'datetime' },
      { name: 'TOTAL', type: 'float' },
      { name: 'TRCODE', type: 'smallint', values: [{ value: 8, label: 'Satis' }] },
    ] };
    const a = analyzeFields(table);
    assert.equal(a.primaryKey, 'LOGICALREF');
    assert.deepEqual(a.referenceFields.map((f) => f.name), ['LOGICALREF', 'STOCKREF']);
    assert.equal(a.referenceFields[1].possibleTarget, 'LG_XXX_ITEMS');
    assert.deepEqual(a.enumFields.map((f) => f.name), ['TRCODE']);
    assert.deepEqual(a.dateFields, ['DATE_']);
    assert.deepEqual(a.amountFields, ['TOTAL']);
  });

  it('alan listesi olmayan tabloda varsayilan PK ile bos sonuc doner', () => {
    const a = analyzeFields({});
    assert.equal(a.primaryKey, 'LOGICALREF');
    assert.deepEqual(a.referenceFields, []);
  });
});
