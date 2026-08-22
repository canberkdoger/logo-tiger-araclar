/**
 * scripts/build-tables.js duman testi: script calisir ve bundle dosyasi 557 tablo icerir
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'scripts', 'build-tables.js');
const BUNDLE = path.join(ROOT, 'src', 'data', 'tables-bundle.json');
const TABLES_DIR = path.join(ROOT, 'src', 'data', 'tables');
const EXPECTED_COUNT = 557;

/**
 * Build scriptini ayri bir node surecinde calistirir ve stdout'u doner
 * @returns {string} Script ciktisi
 */
function runBuildScript() {
  return execFileSync(process.execPath, [SCRIPT], { cwd: ROOT, encoding: 'utf8' });
}

describe('scripts/build-tables.js', () => {
  it('hatasiz calisir ve 557 tablo ile guncel/olusturuldu mesaji basar', () => {
    const output = runBuildScript();
    assert.match(output, /Tablo bundle (guncel \(557 tablo\)|olusturuldu: 557 tablo)/);
    // Ikinci calistirma her zaman "guncel" demeli (dosya degismedi)
    assert.match(runBuildScript(), /^Tablo bundle guncel \(557 tablo\) - yeniden yazilmadi\./);
  });

  it('bundle dosyasi 557 tablo icerir, tableName\'e gore sirali ve kaynak dosya sayisiyla tutarli', () => {
    assert.ok(fs.existsSync(BUNDLE), 'tables-bundle.json olusmali');
    const bundle = JSON.parse(fs.readFileSync(BUNDLE, 'utf8'));
    assert.ok(Array.isArray(bundle));
    assert.equal(bundle.length, EXPECTED_COUNT);

    const jsonFiles = fs.readdirSync(TABLES_DIR).filter((f) => f.endsWith('.json'));
    assert.equal(jsonFiles.length, EXPECTED_COUNT);

    assert.ok(bundle.every((t) => typeof t.tableName === 'string' && t.tableName.length > 0));
    const names = bundle.map((t) => t.tableName);
    assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
    assert.equal(new Set(names).size, EXPECTED_COUNT, 'tableName tekrar etmemeli');
  });
});
