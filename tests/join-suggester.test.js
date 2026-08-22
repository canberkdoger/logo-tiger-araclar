/**
 * join-suggester.js ve relationship-graph.js birim testleri
 * (iliski onerileri: obje/string relatedTables, ters iliski, kisaltilmis adlar)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  suggestJoins,
  findAllJoinSuggestions,
  getBestJoinSuggestion,
  getRelatedTableNames,
  hasRelation,
} from '../src/lib/join-suggester.js';
import {
  normalizeTableName,
  normalizeRelation,
  findTableByName,
  findFieldFromReverse,
} from '../src/lib/relationship-graph.js';

/**
 * Obje formatinda relatedTables kullanan fatura/cari/stok tablolari
 * @returns {{invoice: Object, clcard: Object, items: Object}}
 */
function objectTables() {
  const invoice = {
    tableName: 'LG_XXX_XX_INVOICE',
    relatedTables: [
      { table: 'LG_XXX_CLCARD', field: 'CLIENTREF', description: 'Cari hesap' },
      { table: 'LG_XXX_CLCARD', field: 'RECVREF', description: 'Teslim alan cari' },
    ],
  };
  const clcard = {
    tableName: 'LG_XXX_CLCARD',
    relatedTables: [{ table: 'LG_XXX_PAYPLANS', field: 'PAYMENTREF', description: 'Odeme plani' }],
  };
  const items = {
    tableName: 'LG_XXX_ITEMS',
    relatedTables: [{ table: 'LG_XXX_XX_INVOICE', field: 'LASTINVREF', description: 'Son fatura' }],
  };
  return { invoice, clcard, items };
}

/**
 * Tablo listesinden tableName -> tablo haritasi olusturur
 * @param {Array<Object>} tables - Tablolar
 * @returns {Map<string, Object>}
 */
function toMap(tables) {
  return new Map(tables.map((t) => [t.tableName, t]));
}

describe('suggestJoins', () => {
  it('kaynak tablonun relatedTables alanindan ileri (forward) iliskileri bulur', () => {
    const { invoice, clcard } = objectTables();
    const out = suggestJoins(invoice, clcard);
    assert.equal(out.length, 2);
    assert.deepEqual(out[0], {
      sourceTable: 'LG_XXX_XX_INVOICE',
      sourceField: 'CLIENTREF',
      targetTable: 'LG_XXX_CLCARD',
      targetField: 'LOGICALREF',
      description: 'Cari hesap',
      direction: 'forward',
    });
    assert.equal(out[1].sourceField, 'RECVREF');
  });

  it('hedef tablonun relatedTables alanindan ters (reverse) iliskiyi bulur', () => {
    const { invoice, items } = objectTables();
    const out = suggestJoins(invoice, items);
    assert.deepEqual(out, [{
      sourceTable: 'LG_XXX_XX_INVOICE',
      sourceField: 'LOGICALREF',
      targetTable: 'LG_XXX_ITEMS',
      targetField: 'LASTINVREF',
      description: 'Son fatura',
      direction: 'reverse',
    }]);
  });

  it('eksik girdilerde ve iliskisiz tablolarda bos dizi doner', () => {
    const { clcard, items } = objectTables();
    assert.deepEqual(suggestJoins(clcard, items), []);
    assert.deepEqual(suggestJoins(null, items), []);
    assert.deepEqual(suggestJoins(clcard, {}), []);
    assert.deepEqual(suggestJoins({ tableName: 'X' }, clcard), []);
  });

  it('string formatindaki relatedTables (ornek: LG_XXX_BOMLINE) icin de oneri uretir', () => {
    const bomline = { tableName: 'LG_XXX_BOMLINE', relatedTables: ['LG_XXX_ITEMS', 'LG_XXX_BOMASTER'] };
    const items = { tableName: 'LG_XXX_ITEMS' };
    const [s] = suggestJoins(bomline, items);
    assert.equal(s.direction, 'forward');
    assert.equal(s.targetTable, 'LG_XXX_ITEMS');
    assert.equal(s.sourceField, null, 'string iliskide alan bilgisi yoktur');
    assert.equal(hasRelation(bomline, items), true);
  });

  it('kisaltilmis tablo adi (CLCARD) tam adla (LG_XXX_CLCARD) eslesir', () => {
    const emfline = { tableName: 'LG_XXX_XX_EMFLINE', relatedTables: [{ table: 'CLCARD', field: 'CLIENTREF' }] };
    const clcard = { tableName: 'LG_XXX_CLCARD' };
    const [s] = suggestJoins(emfline, clcard);
    assert.equal(s.sourceField, 'CLIENTREF');
    assert.equal(s.targetTable, 'LG_XXX_CLCARD');
  });

  it('alakasiz kisaltma yanlis eslesmez', () => {
    const t = { tableName: 'LG_XXX_XX_STLINE', relatedTables: [{ table: 'ITEMS', field: 'STOCKREF' }] };
    assert.deepEqual(suggestJoins(t, { tableName: 'LG_XXX_CLCARD' }), []);
  });
});

describe('getBestJoinSuggestion / hasRelation / getRelatedTableNames', () => {
  it('forward oneriyi reverse onerinin onune alir, hic yoksa null doner', () => {
    const { invoice, clcard, items } = objectTables();
    assert.equal(getBestJoinSuggestion(invoice, clcard).direction, 'forward');
    assert.equal(getBestJoinSuggestion(invoice, items).direction, 'reverse');
    assert.equal(getBestJoinSuggestion(clcard, items), null);
  });

  it('hasRelation her iki yonde de iliskiyi tanir', () => {
    const { invoice, clcard, items } = objectTables();
    assert.equal(hasRelation(invoice, clcard), true);
    assert.equal(hasRelation(invoice, items), true);
    assert.equal(hasRelation(clcard, items), false);
  });

  it('getRelatedTableNames tekrarlari atar ve string iliskileri de listeler', () => {
    const { invoice } = objectTables();
    assert.deepEqual(getRelatedTableNames(invoice), ['LG_XXX_CLCARD']);
    assert.deepEqual(getRelatedTableNames({ tableName: 'X' }), []);
    assert.deepEqual(getRelatedTableNames({ relatedTables: ['LG_XXX_ITEMS', { table: 'LG_XXX_ITEMS' }] }), ['LG_XXX_ITEMS']);
  });
});

describe('findAllJoinSuggestions', () => {
  it('ana tablo icin her eklenen tabloya bir kayit, eklenenler arasinda sadece iliski varsa kayit uretir', () => {
    const { invoice, clcard, items } = objectTables();
    const out = findAllJoinSuggestions(invoice, [clcard, items]);
    assert.equal(out.length, 2);
    assert.deepEqual(out.map((o) => o.targetTable), ['LG_XXX_CLCARD', 'LG_XXX_ITEMS']);
    assert.equal(out[0].suggestions.length, 2);
    assert.equal(out[1].suggestions[0].direction, 'reverse');
  });

  it('eklenen tablolar birbirine bagliysa sourceTable/targetTable ciftini ekler', () => {
    const { invoice, clcard, items } = objectTables();
    const out = findAllJoinSuggestions(items, [invoice, clcard]);
    assert.equal(out.length, 3);
    assert.deepEqual(out[2], {
      sourceTable: 'LG_XXX_XX_INVOICE',
      targetTable: 'LG_XXX_CLCARD',
      suggestions: suggestJoins(invoice, clcard),
    });
    assert.deepEqual(findAllJoinSuggestions(items, []), []);
    assert.deepEqual(findAllJoinSuggestions(null, [clcard]), []);
  });
});

describe('relationship-graph (string ve kisaltilmis adlar)', () => {
  it('normalizeTableName LG_ onekini ve XXX/XX placeholderlarini atar', () => {
    assert.equal(normalizeTableName('LG_XXX_XX_INVOICE'), '__INVOICE');
    assert.equal(normalizeTableName('LG_XXX_CLCARD'), '_CLCARD');
    assert.equal(normalizeTableName('CLCARD'), 'CLCARD');
  });

  it('normalizeRelation string ve obje iliskilerini ayni forma getirir', () => {
    assert.deepEqual(normalizeRelation('LG_XXX_ITEMS'), { table: 'LG_XXX_ITEMS', field: null, description: null });
    assert.deepEqual(normalizeRelation({ table: 'LG_XXX_ITEMS', field: 'STOCKREF' }),
      { table: 'LG_XXX_ITEMS', field: 'STOCKREF', description: null });
    // Eski kayitlarda "tableName" anahtari da gorulebiliyor; tolere edilir
    assert.equal(normalizeRelation({ tableName: 'LG_XXX_ITEMS', field: 'X' }).table, 'LG_XXX_ITEMS');
    // Bos/bozuk kayit cokmez
    assert.equal(normalizeRelation({}).table, '');
  });

  it('findTableByName tam, normalize ve sonek (kisaltilmis) eslesmesi yapar', () => {
    const map = toMap([{ tableName: 'LG_XXX_CLCARD' }, { tableName: 'LG_XXX_XX_INVOICE' }]);
    assert.equal(findTableByName('LG_XXX_CLCARD', map).tableName, 'LG_XXX_CLCARD');
    assert.equal(findTableByName('CLCARD', map).tableName, 'LG_XXX_CLCARD');
    assert.equal(findTableByName('LG_001_01_INVOICE', map), null);
    assert.equal(findTableByName('INVOICE', map).tableName, 'LG_XXX_XX_INVOICE');
    assert.equal(findTableByName('YOK', map), null);
    assert.equal(findTableByName(undefined, map), null);
  });

  it('findFieldFromReverse hedef tablonun iliskisinden alan adini ters yonden bulur', () => {
    const { invoice, clcard, items } = objectTables();
    const map = toMap([invoice, clcard, items]);
    assert.equal(findFieldFromReverse('LG_XXX_XX_INVOICE', 'LG_XXX_ITEMS', map), 'LASTINVREF');
    assert.equal(findFieldFromReverse('LG_XXX_XX_INVOICE', 'ITEMS', map), 'LASTINVREF');
    assert.equal(findFieldFromReverse('LG_XXX_CLCARD', 'LG_XXX_ITEMS', map), null);
  });
});
