# Logo Tiger 3 Araçları

Logo Tiger 3 ERP sistemi için geliştirilmiş açık kaynaklı geliştirici araçları. SQL sorgu oluşturma, veritabanı şema gezgini ve REST API dokümantasyonu içerir.

🔗 **Canlı Demo:** [logo.canberkdoger.com](https://logo.canberkdoger.com)

![Logo Tiger 3 Araçları](https://img.shields.io/badge/Logo-Tiger%203-c53030)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![React](https://img.shields.io/badge/React-19-61dafb)
![License](https://img.shields.io/badge/License-MIT-green)

## Özellikler

### Tablo Gezgini
- 557 Logo Tiger 3 veritabanı tablosu
- Tablo alanları, indexler ve ilişkiler
- Kategori bazlı filtreleme
- Anlık arama
- Firma/dönem placeholder desteği (XXX → 001, XX → 01)

### Sorgu Oluşturucu
- Görsel SQL sorgu oluşturma arayüzü
- SELECT, WHERE, ORDER BY, JOIN desteği
- Otomatik placeholder dönüşümü
- Sorguyu kopyalama ve indirme

### Hazır Sorgular
- Cari hesap raporları
- Stok ve envanter sorguları
- Fatura ve sipariş analizleri
- Muhasebe raporları
- Banka ve kasa işlemleri

### REST API Rehberi
- 142 Logo REST API endpoint'i
- HTTP metodları rehberi (GET, POST, PUT, PATCH, DELETE)
- Token tabanlı kimlik doğrulama dokümantasyonu
- Endpoint-tablo eşleştirmeleri
- Örnek kullanımlar ve cURL komutları

### LLM/AI Entegrasyonu
Bu site, yapay zeka sistemlerinin Logo Tiger veritabanı hakkında bilgi edinmesi ve SQL sorgusu oluşturması için tasarlanmış API endpoint'leri sunar.

**Keşif Dosyaları:**
- `/llms.txt` - AI sistemleri için düz metin API kılavuzu
- `/.well-known/ai-plugin.json` - OpenAI plugin formatı
- JSON-LD structured data (ana sayfada)

**API Endpoint'leri:**
```
GET /api/schema              # Genel bilgi ve kullanım kılavuzu
GET /api/schema/tables       # Tüm tabloların listesi
GET /api/schema/tables/{ad}  # Tablo detayları (örn: LG_XXX_XX_STLINE)
GET /api/schema/categories   # Tablo kategorileri
GET /api/schema/search?q=x   # Tablo ve alan arama
GET /api/schema/relationships?table=x  # JOIN önerileri
```

**Örnek AI Kullanımı:**
> "logo.canberkdoger.com adresindeki veritabanı dokümantasyonunu kullanarak 126 firma 01 dönem için satış irsaliyelerini malzeme bazlı listeleyen bir SQL sorgusu yaz."

AI sistemi `/api/schema` endpoint'lerini kullanarak tablo yapılarını, alan açıklamalarını ve JOIN ilişkilerini öğrenir, ardından doğru SQL sorgusunu oluşturur.

### Tema Desteği
- Aydınlık / Karanlık mod
- Sistem tercihini otomatik algılama
- Logo kurumsal renk şeması

## Kurulum

```bash
# Repository'yi klonlayın
git clone https://github.com/canberkdoger/logo-tiger-araclar.git

# Proje dizinine gidin
cd logo-tiger-araclar

# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm run dev
```

Uygulama varsayılan olarak `http://localhost:3010` adresinde çalışır.

## Production Build

```bash
# Production build oluşturun
npm run build

# Production sunucusunu başlatın
npm start
```

## Test ve Lint

```bash
# Birim testleri (Node yerleşik test koşucusu, ek bağımlılık yok)
npm test

# ESLint
npm run lint
```

Testler `tests/` altındadır ve `src/lib/` içindeki saf fonksiyonları (SQL üretimi,
placeholder çözümleme, arama, JOIN önerisi, API parametre doğrulama) kapsar.

## Proje Yapısı

```
src/
├── app/                    # Next.js App Router sayfaları
│   ├── page.js            # Ana sayfa (Tablo Gezgini)
│   ├── sorgu-olusturucu/  # Sorgu Oluşturucu sayfası
│   ├── hazir-sorgular/    # Hazır Sorgular sayfası
│   ├── rest-api/          # REST API Rehberi sayfası
│   └── hakkinda/          # Hakkında sayfası
├── components/
│   ├── layout/            # Navbar, ThemeProvider
│   ├── tables/            # Tablo bileşenleri
│   ├── query/             # Sorgu oluşturucu (QueryBuilder/, JoinBuilder/ alt modülleri)
│   ├── rest/              # REST API bileşenleri (AuthGuide/ alt modülü)
│   ├── config/            # Firma/dönem ayar kutusu
│   └── ui/                # Genel UI bileşenleri
├── hooks/
│   └── useSettings.js     # localStorage ayarlarını React ile senkron tutar
├── styles/
│   └── shared.module.css  # Modüllerin `composes` ile paylaştığı ortak stiller
├── data/
│   ├── schema.json        # Veritabanı şema tanımları (kategoriler, placeholder'lar)
│   ├── tables/            # Her tablo için ayrı JSON dosyası (557 adet)
│   ├── tables-bundle.json # Build sırasında üretilir, git'e eklenmez
│   └── rest-schema.json   # REST API endpoint tanımları
└── lib/
    ├── schema-loader.js        # Şema yükleme fonksiyonları
    ├── placeholder-resolver.js # Placeholder dönüştürücü
    ├── query-builder.js        # SQL üretimi
    ├── join-suggester.js       # JOIN önerileri
    ├── relationship-graph.js   # Tablo ilişki grafiği (API + UI ortak)
    ├── table-analysis.js       # Tablo analizi (referans/enum/tarih alanları)
    └── api-response.js         # API yanıt ve parametre doğrulama yardımcıları
scripts/
└── build-tables.js        # tables/*.json → tables-bundle.json birleştirici
tests/                     # node:test birim testleri
```

### Tablo Verisi Nasıl Yüklenir?

`src/data/tables/` altındaki 557 JSON dosyası, `npm run dev` ve `npm run build` öncesinde
otomatik olarak tek bir `tables-bundle.json` dosyasında birleştirilir (`predev` / `prebuild`).
Uygulama bu tek dosyayı yükler; böylece tarayıcı 557 ayrı istek yerine tek istek yapar.

Bir tablo JSON'u eklediğinizde veya düzenlediğinizde çalışan dev sunucusunu yeniden başlatın
ya da şu komutu çalıştırın:

```bash
npm run build:tables
```

## Logo ile Entegre MES: ProdexMES

Bu araçlar, Logo Tiger ile tam entegre çalışan **[ProdexMES](https://prodexmes.com/)** üretim yönetim platformunun
geliştirilmesi sırasında ortaya çıktı. ProdexMES; üretim, depo, kalite, bakım, planlama ve iş zekâsını tek
platformda toplar; sahada girilen fişler, sevkiyatlar, iadeler, transferler ve sayımlar doğrudan Logo'ya işlenir.

## Placeholder Sistemi

Logo Tiger 3 veritabanında tablolar firma ve dönem numaralarına göre isimlendirilir:

| Placeholder | Açıklama | Örnek |
|-------------|----------|-------|
| `XXX` | Firma numarası (3 haneli) | 001, 002, ... |
| `XX` | Dönem numarası (2 haneli) | 01, 02, ... |

**Örnek:**
- `LG_XXX_CLCARD` → `LG_001_CLCARD` (Cari hesap kartları)
- `LG_XXX_XX_INVOICE` → `LG_001_01_INVOICE` (Faturalar)

## Teknolojiler

- **Framework:** Next.js 16 (App Router)
- **UI:** React 19
- **Styling:** CSS Modules
- **Icons:** Font Awesome 7 (npm paketi, self-host)
- **Test:** Node.js yerleşik `node:test`

## Katkıda Bulunma

1. Bu repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`)
4. Branch'inizi push edin (`git push origin feature/yeni-ozellik`)
5. Pull Request açın

### Katkı Önerileri
- Yeni tablo tanımları eklemek
- Hazır sorgu şablonları eklemek
- REST API endpoint dokümantasyonu genişletmek
- Hata düzeltmeleri
- Arayüz iyileştirmeleri

## Veri Kaynakları

- Logo Unity Data Dictionary Files Ver. 1.0
- SQL Server metadata sorguları
- Logo REST API dokümantasyonu

## Lisans

Bu proje MIT lisansı ile lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## İletişim

**Canberk Döğer**
- Website: [canberkdoger.com](https://canberkdoger.com)
- GitHub: [@canberkdoger](https://github.com/canberkdoger)
- LinkedIn: [/in/canberkdoger](https://linkedin.com/in/canberkdoger)

---

⭐ Bu projeyi faydalı bulduysanız yıldız vermeyi unutmayın!
