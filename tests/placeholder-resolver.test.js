/**
 * placeholder-resolver.js birim testleri (XXX -> firma, XX -> donem)
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveTableName,
  resolveSQL,
  validateFirmNo,
  validatePeriodNo,
  formatFirmNo,
  formatPeriodNo,
  padFirmNo,
  padPeriodNo,
  loadSettings,
  saveSettings,
  getPlaceholdersForType,
} from '../src/lib/placeholder-resolver.js';

describe('resolveTableName', () => {
  it('varsayilan degerlerle XXX -> 001 ve XX -> 01 cevirir', () => {
    assert.equal(resolveTableName('LG_XXX_XX_INVOICE'), 'LG_001_01_INVOICE');
  });

  it('verilen firma ve donem numaralarini kullanir', () => {
    assert.equal(resolveTableName('LG_XXX_XX_STLINE', '123', '07'), 'LG_123_07_STLINE');
  });

  it('donemden bagimsiz tabloda sadece XXX degisir, XX aranmaz', () => {
    assert.equal(resolveTableName('LG_XXX_ITEMS', '005', '09'), 'LG_005_ITEMS');
  });

  it('placeholder icermeyen (programdan bagimsiz) tablo adini aynen doner', () => {
    assert.equal(resolveTableName('L_CAPIFIRM', '002', '03'), 'L_CAPIFIRM');
  });

  it('bos / null tablo adi icin bos string doner', () => {
    assert.equal(resolveTableName(''), '');
    assert.equal(resolveTableName(null), '');
    assert.equal(resolveTableName(undefined), '');
  });

  it('tam SQL metninde birden fazla tablo adini ayni anda cozer', () => {
    const sql = 'SELECT * FROM LG_XXX_XX_INVOICE i JOIN LG_XXX_CLCARD c ON i.CLIENTREF = c.LOGICALREF';
    assert.equal(
      resolveTableName(sql, '010', '02'),
      'SELECT * FROM LG_010_02_INVOICE i JOIN LG_010_CLCARD c ON i.CLIENTREF = c.LOGICALREF'
    );
  });
});

describe('resolveSQL', () => {
  it('{firmNo} ve {donemNo} icin varsayilanlari ve ozel placeholderlari uygular', () => {
    assert.equal(resolveSQL('LG_{firmNo}_{donemNo}_X'), 'LG_001_01_X');
    const out = resolveSQL('SELECT * FROM {table} WHERE FIRM = {firmNo} AND CODE = {code}', {
      firmNo: '042',
      table: 'LG_042_ITEMS',
      code: 'A1',
    });
    assert.equal(out, "SELECT * FROM LG_042_ITEMS WHERE FIRM = 042 AND CODE = A1");
  });
});

describe('dogrulama ve formatlama', () => {
  it('validateFirmNo sadece 3 haneli, validatePeriodNo sadece 2 haneli rakam kabul eder', () => {
    assert.equal(validateFirmNo('001'), true);
    assert.equal(validateFirmNo('1'), false);
    assert.equal(validateFirmNo('12a'), false);
    assert.equal(validatePeriodNo('01'), true);
    assert.equal(validatePeriodNo('001'), false);
  });

  it('formatFirmNo / formatPeriodNo rakam disi karakterleri atar ve uzunlugu sinirlar', () => {
    assert.equal(formatFirmNo('a1b2c3d4'), '123');
    assert.equal(formatFirmNo(7), '7');
    assert.equal(formatPeriodNo('0-1-2'), '01');
  });

  it('padFirmNo / padPeriodNo basa sifir ekleyip sabit uzunluga getirir', () => {
    assert.equal(padFirmNo('1'), '001');
    assert.equal(padFirmNo(12), '012');
    assert.equal(padFirmNo('12345'), '123');
    assert.equal(padPeriodNo(3), '03');
    assert.equal(padPeriodNo(''), '00');
  });

  it('getPlaceholdersForType tablo tipine gore placeholder listesi doner', () => {
    assert.deepEqual(getPlaceholdersForType('period-dependent'), ['XXX', 'XX']);
    assert.deepEqual(getPlaceholdersForType('period-independent'), ['XXX']);
    assert.deepEqual(getPlaceholdersForType('program-independent'), []);
    assert.deepEqual(getPlaceholdersForType('bilinmeyen'), ['XXX']);
  });

  it('window yokken loadSettings varsayilanlari doner, saveSettings hata vermez', () => {
    assert.deepEqual(loadSettings(), { firmNo: '001', periodNo: '01' });
    assert.doesNotThrow(() => saveSettings({ firmNo: '002', periodNo: '02' }));
  });
});
