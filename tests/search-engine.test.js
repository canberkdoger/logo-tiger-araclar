/**
 * search-engine.js birim testleri (arama, filtreleme, siralama, vurgulama)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  searchTables,
  searchFields,
  filterByCategory,
  filterByType,
  sortTables,
  highlightMatches,
} from '../src/lib/search-engine.js';

/**
 * Testlerde kullanilan kucuk ornek tablo seti
 * @returns {Array<Object>} Tablo listesi
 */
function sampleTables() {
  return [
    {
      tableName: 'LG_XXX_XX_INVOICE',
      displayName: 'Faturalar',
      description: 'Satis ve satinalma fatura basliklari',
      category: 'sales',
      type: 'period-dependent',
      fields: [
        { name: 'LOGICALREF', description: 'Kayit referansi', type: 'int' },
        { name: 'CLIENTREF', description: 'Cari hesap referansi', type: 'int' },
        { name: 'FICHENO', description: 'Fis numarasi', type: 'varchar' },
      ],
    },
    {
      tableName: 'LG_XXX_CLCARD',
      displayName: 'Cari Kartlar',
      description: 'Musteri ve tedarikci kartlari',
      category: 'finance',
      type: 'period-independent',
      fields: [
        { name: 'LOGICALREF', type: 'int' },
        { name: 'CODE', description: 'Cari kodu', type: 'varchar' },
      ],
    },
    {
      tableName: 'L_CAPIFIRM',
      displayName: 'Firmalar',
      category: 'system',
      type: 'program-independent',
    },
  ];
}

/**
 * Tablo listesini sadece tableName dizisine indirger
 * @param {Array<Object>} tables - Tablo listesi
 * @returns {string[]} Tablo adlari
 */
function names(tables) {
  return tables.map((t) => t.tableName);
}

describe('searchTables', () => {
  it('bos veya sadece bosluk sorguda ayni diziyi (filtresiz) doner', () => {
    const tables = sampleTables();
    assert.equal(searchTables(tables, ''), tables);
    assert.equal(searchTables(tables, '   '), tables);
    assert.equal(searchTables(tables, null), tables);
  });

  it('tablo adinda buyuk/kucuk harf duyarsiz arar ve sorguyu kirpar', () => {
    assert.deepEqual(names(searchTables(sampleTables(), ' invoice ')), ['LG_XXX_XX_INVOICE']);
    assert.deepEqual(names(searchTables(sampleTables(), 'clcard')), ['LG_XXX_CLCARD']);
  });

  it('displayName ve aciklamada eslesme bulur, aciklama aramasi kapatilabilir', () => {
    assert.deepEqual(names(searchTables(sampleTables(), 'firmalar')), ['L_CAPIFIRM']);
    assert.deepEqual(names(searchTables(sampleTables(), 'tedarikci')), ['LG_XXX_CLCARD']);
    assert.deepEqual(names(searchTables(sampleTables(), 'tedarikci', { searchInDescription: false })), []);
  });

  it('alan adi ve alan aciklamasinda arar, alan aramasi kapatilabilir', () => {
    assert.deepEqual(names(searchTables(sampleTables(), 'clientref')), ['LG_XXX_XX_INVOICE']);
    assert.deepEqual(names(searchTables(sampleTables(), 'cari kodu')), ['LG_XXX_CLCARD']);
    assert.deepEqual(names(searchTables(sampleTables(), 'logicalref', { searchInFields: false })), []);
  });

  it('caseSensitive seceneginde harf buyuklugu eslesmeli', () => {
    assert.deepEqual(names(searchTables(sampleTables(), 'invoice', { caseSensitive: true })), []);
    assert.deepEqual(names(searchTables(sampleTables(), 'INVOICE', { caseSensitive: true })), ['LG_XXX_XX_INVOICE']);
  });
});

describe('searchFields', () => {
  it('alan adi, aciklama ve tipe gore filtreler', () => {
    const invoice = sampleTables()[0];
    assert.deepEqual(searchFields(invoice, 'REF').map((f) => f.name), ['LOGICALREF', 'CLIENTREF']);
    assert.deepEqual(searchFields(invoice, 'varchar').map((f) => f.name), ['FICHENO']);
    assert.deepEqual(searchFields(invoice, 'fis num').map((f) => f.name), ['FICHENO']);
  });

  it('bos sorguda tum alanlari, alani olmayan tabloda bos dizi doner', () => {
    const [invoice, , firm] = sampleTables();
    assert.equal(searchFields(invoice, '').length, 3);
    assert.deepEqual(searchFields(firm, 'x'), []);
    assert.deepEqual(searchFields(firm, ''), []);
  });
});

describe('filterByCategory / filterByType / sortTables', () => {
  it('kategori filtresi: all veya bos ise tumunu, aksi halde sadece eslesenleri doner', () => {
    const tables = sampleTables();
    assert.equal(filterByCategory(tables, 'all'), tables);
    assert.equal(filterByCategory(tables, ''), tables);
    assert.deepEqual(names(filterByCategory(tables, 'finance')), ['LG_XXX_CLCARD']);
    assert.deepEqual(filterByCategory(tables, 'yok'), []);
  });

  it('tip filtresi period-dependent / period-independent ayrimi yapar', () => {
    const tables = sampleTables();
    assert.deepEqual(names(filterByType(tables, 'period-dependent')), ['LG_XXX_XX_INVOICE']);
    assert.deepEqual(names(filterByType(tables, 'program-independent')), ['L_CAPIFIRM']);
    assert.equal(filterByType(tables, 'all'), tables);
  });

  it('sortTables kaynak diziyi degistirmeden artan/azalan siralar', () => {
    const tables = sampleTables();
    const asc = sortTables(tables, 'displayName');
    assert.deepEqual(asc.map((t) => t.displayName), ['Cari Kartlar', 'Faturalar', 'Firmalar']);
    const desc = sortTables(tables, 'tableName', 'desc');
    assert.deepEqual(names(desc), ['LG_XXX_XX_INVOICE', 'LG_XXX_CLCARD', 'L_CAPIFIRM']);
    assert.deepEqual(names(tables), ['LG_XXX_XX_INVOICE', 'LG_XXX_CLCARD', 'L_CAPIFIRM']);
  });
});

describe('highlightMatches', () => {
  it('tum eslesmeleri harf duyarsiz bulur ve orijinal metni korur', () => {
    assert.deepEqual(highlightMatches('LG_XXX_CLCARD', 'xx'), [
      { text: 'LG_', highlight: false },
      { text: 'XX', highlight: true },
      { text: 'X_CLCARD', highlight: false },
    ]);
    assert.deepEqual(highlightMatches('Cari Cari', 'cari'), [
      { text: 'Cari', highlight: true },
      { text: ' ', highlight: false },
      { text: 'Cari', highlight: true },
    ]);
  });

  it('eslesme yoksa veya sorgu bossa tek parca doner', () => {
    assert.deepEqual(highlightMatches('Faturalar', 'zzz'), [{ text: 'Faturalar', highlight: false }]);
    assert.deepEqual(highlightMatches('Faturalar', ''), [{ text: 'Faturalar', highlight: false }]);
  });
});
