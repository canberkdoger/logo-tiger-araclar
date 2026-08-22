import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ApiError,
  parseIntParam,
  parseEnumParam,
  parseTableNameParam,
  parseTextParam,
  jsonOk,
  jsonError,
  handleRouteError,
} from '../src/lib/api-response.js';

describe('parseIntParam', () => {
  const opts = { name: 'limit', min: 1, max: 500, fallback: 50 };

  it('parametre yoksa varsayilani doner', () => {
    assert.equal(parseIntParam(null, opts), 50);
    assert.equal(parseIntParam('', opts), 50);
  });

  it('gecerli sayiyi parse eder ve sinirlar', () => {
    assert.equal(parseIntParam('20', opts), 20);
    assert.equal(parseIntParam('99999', opts), 500);
    assert.equal(parseIntParam('0', opts), 1);
    assert.equal(parseIntParam('-5', opts), 1);
  });

  it('sayi olmayan degerde 400 ApiError firlatir', () => {
    assert.throws(() => parseIntParam('abc', opts), (err) => err instanceof ApiError && err.status === 400);
    assert.throws(() => parseIntParam('1.5', opts), ApiError);
  });
});

describe('parseEnumParam', () => {
  const opts = { name: 'type', allowed: ['tables', 'fields', 'all'], fallback: 'all' };

  it('izin verilen degeri aynen doner, yoksa varsayilan', () => {
    assert.equal(parseEnumParam('fields', opts), 'fields');
    assert.equal(parseEnumParam(null, opts), 'all');
  });

  it('izin verilmeyen degerde 400 firlatir', () => {
    assert.throws(() => parseEnumParam('everything', opts), (err) => err.status === 400);
  });
});

describe('parseTableNameParam', () => {
  it('harf, rakam ve alt cizgiyi kabul eder', () => {
    assert.equal(parseTableNameParam('LG_XXX_XX_STLINE'), 'LG_XXX_XX_STLINE');
    assert.equal(parseTableNameParam('  L_CAPIDOC '), 'L_CAPIDOC');
  });

  it('bos, cok uzun veya ozel karakterli adi reddeder', () => {
    assert.throws(() => parseTableNameParam(''), ApiError);
    assert.throws(() => parseTableNameParam('LG_ITEMS; DROP TABLE'), ApiError);
    assert.throws(() => parseTableNameParam('A'.repeat(65)), ApiError);
  });
});

describe('parseTextParam', () => {
  const opts = { name: 'q', minLength: 2, maxLength: 10 };

  it('kirpar ve uzunlugu dogrular', () => {
    assert.equal(parseTextParam('  stok ', opts), 'stok');
    assert.throws(() => parseTextParam('a', opts), ApiError);
    assert.throws(() => parseTextParam(null, opts), ApiError);
    assert.throws(() => parseTextParam('x'.repeat(11), opts), ApiError);
  });
});

describe('json yanitlari', () => {
  it('jsonOk success:true ve cache header ekler', async () => {
    const res = jsonOk({ count: 1 });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('cache-control'), /s-maxage=86400/);
    assert.deepEqual(await res.json(), { success: true, count: 1 });
  });

  it('jsonError success:false doner ve cache kapatir', async () => {
    const res = jsonError(404, 'yok', { tip: 't' });
    assert.equal(res.status, 404);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await res.json(), { success: false, error: 'yok', tip: 't' });
  });

  it('handleRouteError ApiError icin durum kodunu korur, digerlerinde 500 doner', async () => {
    const a = handleRouteError(new ApiError(400, 'kotu istek'));
    assert.equal(a.status, 400);
    const origError = console.error;
    console.error = () => {};
    try {
      const b = handleRouteError(new Error('patladi'));
      assert.equal(b.status, 500);
      const body = await b.json();
      assert.equal(body.success, false);
      assert.doesNotMatch(body.error, /patladi/, 'ic hata mesaji disari sizmamali');
    } finally {
      console.error = origError;
    }
  });
});
