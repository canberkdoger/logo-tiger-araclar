# Değişiklik Günlüğü

Tüm önemli değişiklikler bu dosyada tutulur. Sürümleme [Semantic Versioning](https://semver.org/lang/tr/) kurallarına uyar.

## [1.2.0] - 2026-08-22

### Performans
- **Sayfa açılışı ~28 sn'den 1 sn'nin altına indi.** 557 tablo JSON'u tarayıcıdan tek tek, ardışık olarak yükleniyordu (557 istek). Artık build sırasında tek bir `tables-bundle.json` üretiliyor ve tek istekle geliyor (`scripts/build-tables.js`, `predev`/`prebuild` ile otomatik).
- Font Awesome CDN yerine npm paketinden self-host ediliyor; sayfada harici istek kalmadı, render-blocking CSS bağımlılığı kaldırıldı.
- "Yükleniyor..." spinner'ı kaldırıldı; tablolar ilk render'da hazır. Arama `useDeferredValue` ile yazarken takılmıyor.
- API yanıtları CDN'de 24 saat cache'leniyor (`Cache-Control: s-maxage=86400, stale-while-revalidate`).

### REST API
- Ortak yanıt ve doğrulama katmanı (`src/lib/api-response.js`). Geçersiz parametreler artık sessizce boş sonuç yerine **HTTP 400 + açıklayıcı mesaj** döner (`?limit=abc`, `?type=bad`, `?depth=abc`, geçersiz tablo adı, bilinmeyen kategori).
- `search` için `q` 2–100 karakter, `limit` 1–500; `relationships` için `depth` 1–3.
- Hata yanıtları iç hata mesajını dışarı sızdırmıyor.
- `/api/schema` ve `llms.txt`'ye AI sistemleri için `relatedProducts` (ProdexMES) bilgisi eklendi.

### Düzeltilen Hatalar
- **Sorgu oluşturucu:** DISTINCT + TOP birlikte kullanıldığında geçersiz T-SQL üretiliyordu (`SELECT TOP 10 DISTINCT`); artık `SELECT DISTINCT TOP 10`.
- **JOIN önerileri:** `relatedTables` alanı string formatında olan 72 tablo (örn. `LG_XXX_BOMLINE`) ve kısaltılmış adla (`CLCARD` → `LG_XXX_CLCARD`) tanımlanan ilişkiler hiç öneri üretmiyordu; düzeltildi.
- **Veri:** 13 tablo JSON'unda `relatedTables` içinde `"tableName"` anahtarı kullanılmıştı (`"table"` olmalı); veri düzeltildi, okuyucu da toleranslı hale getirildi.
- `IN` / `NOT IN` koşulunda sayısal değer hata veriyordu.
- `--border-default` ve `--accent-hover` CSS token'ları 15 dosyada kullanılıyor ama tanımlı değildi: bazı kenarlıklar çizilmiyor, "+" butonu hover'da şeffaflaşıyordu. Tanımlandı.
- Hazır sorgular sayfasında parametre listesi artık SQL'den otomatik çıkarılıyor (önceden 4 parametre sabit kodluydu).

### Arayüz
- Üst bar ve panel boşlukları sıkılaştırıldı; ana sayfada ilk tablo satırı 255 px yerine 202 px yukarıdan başlıyor. Firma/Dönem ayar kutusu tek satır.
- Firma/Dönem ayarı değiştiğinde tüm sayfalar ve SQL önizlemeleri anında güncelleniyor (`useSettings` hook'u, `localStorage` ile senkron).
- Her rotanın kendi `<title>` ve `description`'ı var (önceden tüm sayfalar aynı başlığı paylaşıyordu).
- Mobilde ayar alanları yan yana.
- Ana sayfa boş durumunda, hakkında sayfasında ve footer'da **ProdexMES** (Logo Tiger ile tam entegre MES) tanıtımı.

### Geliştirici Deneyimi
- **80 birim testi** (`npm test`, Node yerleşik `node:test`, ek bağımlılık yok): SQL üretimi, placeholder çözümleme, arama, JOIN önerisi, ilişki grafiği, tablo analizi, API doğrulama, bundle script'i.
- **ESLint 9** flat config (`npm run lint`); Next 16'da kaldırılan `next lint` yerine `eslint .`. Proje 0 hata / 0 uyarı.
- 300 satır üstü dosyalar alt modüllere bölündü: `QueryBuilder` 736→131, `JoinBuilder` 347→160, `AuthGuide` 309→61, `relationships` route 305→61 satır. Ortak mantık `src/lib/relationship-graph.js`, `table-analysis.js`, `alias-generator.js`'e taşındı.
- 21 CSS modülü ortak `src/styles/shared.module.css`'i `composes` ile paylaşıyor (5.612 → 5.249 satır).
- `middleware.js` → `proxy.js` (Next 16 deprecation uyarısı giderildi).
- `hazir-sorgular` ve `rest-api` sayfaları server component + client alt bileşen.
- Next.js 16.3.2, React 19.2.8, Font Awesome 7.3.1; `package.json` `type: module`.

## [1.1.2] - 2026-01-19

- README'ye LLM/AI entegrasyonu bölümü eklendi.

## [1.1.0] - 2026-01-19

- Çoklu tablo JOIN desteği ve REST API endpoint'leri.
