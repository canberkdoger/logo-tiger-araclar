#!/usr/bin/env node
/**
 * Tablo JSON dosyalarini tek bir bundle dosyasinda birlestirir.
 *
 * Neden: 557 ayri dosyayi tarayicidan tek tek yuklemek ~28 sn suruyordu.
 * Tek dosya -> tek istek -> ~0.5 sn.
 *
 * Kullanim: node scripts/build-tables.js
 * (package.json'daki predev/prebuild script'leri otomatik calistirir)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const TABLES_DIR = path.join(__dirname, '..', 'src', 'data', 'tables');
const OUTPUT_FILE = path.join(__dirname, '..', 'src', 'data', 'tables-bundle.json');

/**
 * Tablo dizinindeki tum JSON dosyalarini okuyup tek diziye toplar
 * @returns {Array<Object>} tableName'e gore siralanmis tablo listesi
 */
function collectTables() {
  const files = fs
    .readdirSync(TABLES_DIR)
    .filter((file) => file.endsWith('.json'))
    .sort();

  const tables = [];
  const errors = [];

  for (const file of files) {
    const filePath = path.join(TABLES_DIR, file);
    try {
      const table = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (!table.tableName) {
        errors.push(`${file}: "tableName" alani eksik`);
        continue;
      }
      tables.push(table);
    } catch (error) {
      errors.push(`${file}: ${error.message}`);
    }
  }

  if (errors.length > 0) {
    console.error('Tablo bundle olusturulamadi / Failed to build table bundle:');
    errors.forEach((err) => console.error(`  - ${err}`));
    process.exit(1);
  }

  tables.sort((a, b) => a.tableName.localeCompare(b.tableName));
  return tables;
}

/**
 * Bundle dosyasini yazar (sadece icerik degistiyse)
 * @param {Array<Object>} tables - Tablo listesi
 */
function writeBundle(tables) {
  const content = JSON.stringify(tables);

  if (fs.existsSync(OUTPUT_FILE) && fs.readFileSync(OUTPUT_FILE, 'utf8') === content) {
    console.log(`Tablo bundle guncel (${tables.length} tablo) - yeniden yazilmadi.`);
    return;
  }

  fs.writeFileSync(OUTPUT_FILE, content, 'utf8');
  const sizeKB = Math.round(Buffer.byteLength(content, 'utf8') / 1024);
  console.log(`Tablo bundle olusturuldu: ${tables.length} tablo, ${sizeKB} KB -> ${path.relative(process.cwd(), OUTPUT_FILE)}`);
}

writeBundle(collectTables());
