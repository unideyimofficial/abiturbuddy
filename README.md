# AbiturBuddy – Pilot başvuru sitesi

Pilot başvurusu toplayan tek sayfalık, iki dilli (Almanca `/`, Türkçe `/tr/`) tanıtım sitesi.
Astro ile üretilen statik bir sitedir, Cloudflare Pages'te yayınlanır.

| Sayfa | Adres |
| --- | --- |
| Ana sayfa (Almanca, öğrenciye "du") | `/` |
| Ana sayfa (Türkçe, veliye "siz") | `/tr/` |
| Mentor başvurusu | `/mentor-werden/`, `/tr/mentor-werden/` |
| Impressum, Datenschutz (yalnızca Almanca) | `/impressum/`, `/datenschutz/` |

## Yerelde çalıştırma

Gerekenler: Node.js 22 veya üzeri.

```sh
npm install
npm run dev        # http://localhost:4321 adresinde canlı önizleme
npm run build      # dist/ klasörüne statik site üretir
npm run preview    # üretilen siteyi yerelde gösterir
```

Formları gerçekten göndermek için `.env.example` dosyasını `.env` olarak kopyalayıp `FORM_ENDPOINT` değerini girin.
Değer boşsa formlar doğrulama yapar ama veri göndermez; teşekkür ekranında sarı bir geliştirme notu çıkar.

## Metinleri değiştirme

Kodla uğraşmadan değiştirilebilecek her şey üç dosyadadır:

- `src/content/de.json` – Almanca metinler (ana sayfa, formlar, SSS, mentor sayfası)
- `src/content/tr.json` – Türkçe metinler. Çeviri değildir, veliye göre ayrı yazılmıştır.
- `src/settings.json` – ayarlar ve şirket bilgileri

İki dil dosyası aynı yapıdadır: bir dosyaya madde (ör. yeni bir SSS sorusu) eklerseniz diğerine de ekleyin.
JSON'da metin çift tırnak içinde yazılır; metnin içinde çift tırnak gerekiyorsa `„…“` kullanın.

### Ayarlar (`src/settings.json`)

| Ayar | Ne yapar |
| --- | --- |
| `formsEnabled` | `false` iken (şu anki durum) sitede form yoktur; ön görüşme ve mentor bölümlerinde `contactEmail` adresine e-posta bağlantısı çıkar ve Datenschutz buna göre e-posta iletişimini anlatır. `true` yapmadan önce `FORM_ENDPOINT` ayarlayın. |
| `showPrices` | `true` olunca paket kartlarında `prices` içindeki fiyatlar görünür. `false` iken "Ücreti ön görüşmede konuşuyoruz" yazar. Varsayılan: `false`. |
| `prices` | Paket fiyatları (`basis` = Temel, `ziel` = Hedef Bölüm). |
| `showMentors` | `true` olunca Mentorlar bölümü görünür. Yalnızca adı, bölümü ve üniversitesi dolu kayıtlar gösterilir. Varsayılan: `false`. |
| `mentors` | Mentor listesi: `name`, `studium`, `uni`, `abiturNote`. Yalnızca onay vermiş gerçek mentorları girin (en az 3). |
| `contactEmail` | Footer'daki iletişim e-postası. |
| `company` | Impressum ve Datenschutz'taki şirket bilgileri. |
| `formProcessor` | Form verisini alan hizmet (Datenschutz'ta yazılır). |

## Yer tutucular ve yayına almadan önce

Açık kararlar verilene kadar `[PLATZHALTER: …]` / `[YER TUTUCU: …]` ile işaretli yer tutucular kullanılır;
Impressum ve Datenschutz sayfalarında bunlar sarı vurgulanır ve sayfanın başında bir ENTWURF uyarısı durur.

Yayına almadan önce:

1. `src/settings.json` içindeki `company`, `contactEmail`, `formProcessor` alanlarını doldurun.
2. SSS'deki iptal koşulunu (`de.json` ve `tr.json`, "kündigen" / "İptal" sorusu) ve Datenschutz'taki saklama süresini yazın.
3. Impressum ve Datenschutz metinlerini bir uzmana kontrol ettirin, sonra iki sayfadaki `draft-banner` paragrafını silin.
4. Üretim `FORM_ENDPOINT` değeriyle derleyip kontrol edin:

   ```sh
   FORM_ENDPOINT=https://... npm run build && npm run check:launch
   ```

   Komut, yer tutucu veya eksik form adresi kaldıysa hangi sayfada olduğunu söyler ve hata verir.

## Formlar

- İki form da veriyi `FORM_ENDPOINT` adresine `multipart/form-data` olarak POST eder (Formspree, Getform, Basin veya kendi Cloudflare Worker'ınız gibi bu biçimi kabul eden her hizmet olur).
  JavaScript kapalıysa tarayıcı formu doğrudan aynı adrese gönderir.
- Her gönderimde `form` alanı formu ayırt eder (`vorgespraech` veya `mentor`); `sprache_seite` hangi dildeki sayfadan gelindiğini söyler.
- Ön görüşme alanları: `eltern_name`, `email`, `telefon`, `klassenstufe`, `bundesland`, `paket`, `wunschstudium`, `gespraechssprache`, `einwilligung`.
  Öğrencinin adı ve doğum tarihi istenmez.
- Mentor alanları: `name`, `email`, `universitaet`, `studiengang`, `abiturjahr`, `abiturnote`, `bundesland`, `tuerkisch`, `einwilligung`.
- Spam: `website` adlı gizli bir honeypot alanı. Doluysa site hiçbir şey göndermez; alan yine de gönderilir ki alıcı tarafta da filtrelenebilsin. CAPTCHA yok.

## Yayına alma (Cloudflare Pages)

1. Cloudflare panelinde **Workers & Pages → Create → Pages → Connect to Git**, bu repoyu seçin.
2. Build ayarları:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Ortam değişkenleri: `FORM_ENDPOINT` (Production ve Preview için), gerekirse `NODE_VERSION=22`
3. **Custom domains** altında `abiturbuddy.de` ekleyin.
4. `abiturbuddy.com` için: alan adını Cloudflare'e ekleyin, **Rules → Redirect Rules** ile tüm istekleri
   `https://abiturbuddy.de` adresine 301 yönlendirin (yol korunarak).
5. Ana alan adı değişirse `astro.config.mjs` içindeki `SITE` ve `public/robots.txt` içindeki sitemap adresini güncelleyin.

Her `main` push'u yayına çıkar; diğer dallar ve PR'lar Cloudflare'de otomatik önizleme adresi alır.

## Teknik notlar

- Yazı tipleri (Inter, Bricolage Grotesque) npm'den gelir ve sitenin kendi alan adından sunulur; Google Fonts yok.
- Çerez, izleme ve üçüncü taraf analitiği yok, bu yüzden çerez banner'ı da yok. Analitik gerekirse çerezsiz bir araç (ör. Cloudflare Web Analytics) seçin ve Datenschutz'a ekleyin.
- SEO: her sayfada başlık, açıklama, canonical, `hreflang` (de, tr, x-default), Open Graph görseli (`public/og.png`); `sitemap-index.xml` build sırasında üretilir.
- Open Graph görselini değiştirmek için `scripts/og-image.html` dosyasını düzenleyip `node scripts/og-image.mjs` çalıştırın (Playwright gerekir).
- Lighthouse (mobil, ilk sürüm): `/`, `/tr/`, `/mentor-werden/` sayfalarında dört kategoride 100.

## Klasör yapısı

```
src/
  content/de.json, tr.json   metinler
  settings.json              ayarlar, şirket bilgileri
  components/HomePage.astro  ana sayfa bölümleri (iki dil için ortak)
  components/MentorPage.astro
  components/form/           formlar ve alan bileşeni
  scripts/forms.ts           form doğrulama ve gönderim
  pages/                     adresler (/, /tr/, /mentor-werden/, ...)
  styles/global.css          tasarım
public/                      favicon, og.png, robots.txt, Cloudflare _headers
scripts/check-launch.mjs     yayın öncesi kontrol
```
