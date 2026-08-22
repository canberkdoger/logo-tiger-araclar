/**
 * query-builder.js birim testleri (SELECT / WHERE / JOIN uretimi)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSelectQuery,
  buildWhereClause,
  formatValue,
  buildJoin,
  formatSQL,
  tokenizeSQL,
  OPERATORS,
} from '../src/lib/query-builder.js';

/**
 * Sorguyu satirlara boler (beklenen cikti ile satir bazli karsilastirma icin)
 * @param {string} sql - Uretilen SQL
 * @returns {string[]} Satirlar
 */
function lines(sql) {
  return sql.split('\n');
}

describe('buildSelectQuery', () => {
  it('en sade haliyle SELECT * FROM tablo uretir', () => {
    const sql = buildSelectQuery({ tableName: 'LG_001_01_INVOICE' });
    assert.equal(sql, 'SELECT *\nFROM LG_001_01_INVOICE');
  });

  it('bos fields dizisi verilirse yine * kullanir', () => {
    const sql = buildSelectQuery({ tableName: 'T', fields: [] });
    assert.equal(lines(sql)[0], 'SELECT *');
  });

  it('birden fazla alani ayri satirlarda hizalar', () => {
    const sql = buildSelectQuery({ tableName: 'T', fields: ['LOGICALREF', 'FICHENO'] });
    assert.deepEqual(lines(sql), ['SELECT LOGICALREF,', '       FICHENO', 'FROM T']);
  });

  it('alias, DISTINCT ve ORDER BY (varsayilan ASC) uygular', () => {
    const sql = buildSelectQuery({
      tableName: 'LG_001_CLCARD',
      tableAlias: 'c',
      fields: ['c.CODE'],
      distinct: true,
      orderBy: [{ field: 'c.CODE' }, { field: 'c.NAME', direction: 'DESC' }],
    });
    assert.deepEqual(lines(sql), [
      'SELECT DISTINCT c.CODE',
      'FROM LG_001_CLCARD c',
      'ORDER BY c.CODE ASC, c.NAME DESC',
    ]);
  });

  it('limit verilirse SQL Server TOP ifadesine cevirir', () => {
    const sql = buildSelectQuery({ tableName: 'T', limit: 10 });
    assert.equal(lines(sql)[0], 'SELECT TOP 10 *');
  });

  it('DISTINCT + limit birlikte gecerli T-SQL sirasi "SELECT DISTINCT TOP n" uretir', () => {
    // Dogru T-SQL: SELECT DISTINCT TOP 10 ... - mevcut davranis belgeleniyor
    const sql = buildSelectQuery({ tableName: 'T', distinct: true, limit: 10 });
    assert.equal(lines(sql)[0], 'SELECT DISTINCT TOP 10 *');
  });

  it('bos where dizisi ve gecersiz kosullar WHERE satiri uretmez', () => {
    assert.equal(buildSelectQuery({ tableName: 'T', where: [] }), 'SELECT *\nFROM T');
    const sql = buildSelectQuery({ tableName: 'T', where: [{ field: 'A' }, { operator: 'eq' }] });
    assert.equal(sql, 'SELECT *\nFROM T');
  });

  it('birden fazla WHERE kosulunu AND ile ayri satirlara yazar', () => {
    const sql = buildSelectQuery({
      tableName: 'T',
      where: [
        { field: 'TRCODE', operator: 'eq', value: 8 },
        { field: 'CANCELLED', operator: 'eq', value: 0 },
        { field: 'DATE_', operator: 'isNotNull' },
      ],
    });
    assert.deepEqual(lines(sql).slice(2), [
      'WHERE TRCODE = 8',
      '  AND CANCELLED = 0',
      '  AND DATE_ IS NOT NULL',
    ]);
  });

  it('alias kullanan tek JOIN uretir', () => {
    const sql = buildSelectQuery({
      tableName: 'LG_001_01_INVOICE',
      tableAlias: 'i',
      joins: [{
        type: 'LEFT', table: 'LG_001_CLCARD', tableAlias: 'c',
        leftAlias: 'i', leftField: 'CLIENTREF', rightAlias: 'c', rightField: 'LOGICALREF',
      }],
    });
    assert.equal(lines(sql)[2], 'LEFT JOIN LG_001_CLCARD c ON i.CLIENTREF = c.LOGICALREF');
  });

  it('alias yoksa tablo adlarini kullanir ve birden fazla JOIN sirasini korur', () => {
    const sql = buildSelectQuery({
      tableName: 'LG_001_01_STLINE',
      joins: [
        { table: 'LG_001_ITEMS', leftTable: 'LG_001_01_STLINE', leftField: 'STOCKREF',
          rightTable: 'LG_001_ITEMS', rightField: 'LOGICALREF' },
        { type: 'left', table: 'LG_001_01_STFICHE', leftTable: 'LG_001_01_STLINE', leftField: 'STFICHEREF',
          rightTable: 'LG_001_01_STFICHE', rightField: 'LOGICALREF' },
      ],
    });
    assert.deepEqual(lines(sql).slice(2), [
      'INNER JOIN LG_001_ITEMS ON LG_001_01_STLINE.STOCKREF = LG_001_ITEMS.LOGICALREF',
      'LEFT JOIN LG_001_01_STFICHE ON LG_001_01_STLINE.STFICHEREF = LG_001_01_STFICHE.LOGICALREF',
    ]);
  });
});

describe('buildWhereClause', () => {
  it('string degerleri tek tirnakla sarar ve tirnaklari escape eder', () => {
    assert.equal(buildWhereClause({ field: 'NAME', operator: 'eq', value: "O'Neil" }), "NAME = 'O''Neil'");
  });

  it('LIKE turevlerinde yuzde isaretlerini dogru yere koyar', () => {
    assert.equal(buildWhereClause({ field: 'CODE', operator: 'like', value: 'AB' }), "CODE LIKE '%AB%'");
    assert.equal(buildWhereClause({ field: 'CODE', operator: 'startsWith', value: 'AB' }), "CODE LIKE 'AB%'");
    assert.equal(buildWhereClause({ field: 'CODE', operator: 'endsWith', value: 'AB' }), "CODE LIKE '%AB'");
  });

  it('IN / NOT IN virgulle ayrilmis listeyi parcalar ve bosluklari kirpar', () => {
    assert.equal(buildWhereClause({ field: 'TRCODE', operator: 'in', value: '1, 2 ,3' }), "TRCODE IN ('1', '2', '3')");
    assert.equal(buildWhereClause({ field: 'TRCODE', operator: 'notIn', value: 'A,B' }), "TRCODE NOT IN ('A', 'B')");
  });

  it('BETWEEN, IS NULL ve bilinmeyen operator (= varsayilan)', () => {
    assert.equal(buildWhereClause({ field: 'DATE_', operator: 'between', value: '2024-01-01', value2: '2024-12-31' }),
      "DATE_ BETWEEN '2024-01-01' AND '2024-12-31'");
    assert.equal(buildWhereClause({ field: 'X', operator: 'isNull' }), 'X IS NULL');
    assert.equal(buildWhereClause({ field: 'X', operator: 'bilinmeyen', value: 5 }), 'X = 5');
  });

  it('field veya operator eksikse null doner', () => {
    assert.equal(buildWhereClause({ operator: 'eq', value: 1 }), null);
    assert.equal(buildWhereClause({ field: 'X' }), null);
  });

  it('OPERATORS listesi buildWhereClause ile uyumlu ve needsValue bayraklari dogru', () => {
    const noValue = OPERATORS.filter((o) => !o.needsValue).map((o) => o.value);
    assert.deepEqual(noValue, ['isNull', 'isNotNull']);
    assert.ok(OPERATORS.find((o) => o.value === 'between').needsValue2);
  });
});

describe('formatValue / buildJoin', () => {
  it('null, sayi, boolean ve string degerleri SQL formatina cevirir', () => {
    assert.equal(formatValue(null), 'NULL');
    assert.equal(formatValue(undefined), 'NULL');
    assert.equal(formatValue(42), '42');
    assert.equal(formatValue(true), '1');
    assert.equal(formatValue(false), '0');
    assert.equal(formatValue("it's"), "'it''s'");
  });

  it('buildJoin tipleri buyuk/kucuk harf duyarsiz cozer, bilinmeyeni INNER yapar', () => {
    assert.equal(buildJoin({ type: 'full', table: 'B', on: 'A.X = B.Y' }), 'FULL OUTER JOIN B ON A.X = B.Y');
    assert.equal(buildJoin({ type: 'WEIRD', table: 'B', on: 'A.X = B.Y' }), 'INNER JOIN B ON A.X = B.Y');
    assert.equal(buildJoin({ table: 'B' }), '');
  });
});

describe('formatSQL / tokenizeSQL', () => {
  it('formatSQL anahtar kelimelerden once satir sonu ekler', () => {
    const out = formatSQL('SELECT * FROM T WHERE A = 1 AND B = 2');
    assert.equal(out, 'SELECT *\nFROM T\nWHERE A = 1\nAND B = 2');
  });

  it('tokenizeSQL tokenlari tiplerine gore siniflar ve satir sonlarini korur', () => {
    const tokens = tokenizeSQL("SELECT COUNT(*) FROM T\nWHERE NAME = 'x' AND ID > 10");
    const byType = (type) => tokens.filter((t) => t.type === type).map((t) => t.value);
    assert.deepEqual(byType('keyword'), ['SELECT', 'FROM', 'WHERE', 'AND']);
    assert.deepEqual(byType('function'), ['COUNT']);
    assert.deepEqual(byType('string'), ["'x'"]);
    assert.deepEqual(byType('number'), ['10']);
    assert.deepEqual(byType('identifier'), ['T', 'NAME', 'ID']);
    assert.equal(byType('newline').length, 1);
  });
});
