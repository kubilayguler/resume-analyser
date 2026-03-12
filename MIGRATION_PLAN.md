# Laravel Migration Plan

## Mimari Genel Bakış

```
[React + Inertia.js (Frontend)]
         ↕ Inertia Protocol
[Laravel (Source of Truth)]
  - Auth (Sanctum / Session)
  - Users, Jobs, Resumes (DB)
  - Dosya Yönetimi
  - FastAPI'ye HTTP istekleri yönlendirir
         ↕ Internal HTTP (JSON)
[FastAPI (AI Servisi — Bağımsız)]
  - /analyze  → CV analizi + Gemini
  - /classify → ML model (Random Forest)
```

---

## Adımlar

### 1. Laravel Projesi Kurulumu
- [x] Composer ile Laravel projesi oluşturma (`laravel new`)
- [x] `.env` yapılandırması (DB, APP_URL)
- [x] Temel klasör yapısının doğrulanması
- [x] `php artisan serve` ile çalıştırma testi

### 2. Veritabanı & Modeller
- [x] MySQL bağlantısının `.env`'e eklenmesi
- [x] `users` tablosu migration (mevcut alanlara göre genişletilmiş)
- [x] `jobs` tablosu migration (`job_listings` olarak, `laravel` schema)
- [x] `resumes` tablosu migration
- [x] Eloquent Model'lerin oluşturulması (User, Job, Resume)
- [x] Model ilişkilerinin tanımlanması (hasMany / belongsTo)

### 3. Authentication (Laravel Breeze + Sanctum)
- [x] Laravel Breeze kurulumu (API stack)
- [x] Sanctum token tabanlı auth yapılandırması
- [x] Register / Login / Logout endpoint'leri
- [x] `role` alanı (JOB_SEEKER / EMPLOYER) desteği
- [x] Auth middleware'in route'lara eklenmesi

### 4. Inertia.js + React Kurulumu
- [x] `inertia-laravel` paketi kurulumu
- [x] Vite + React yapılandırması
- [x] Root Inertia layout (app.blade.php)
- [x] İlk test sayfası (Dashboard.jsx)
- [x] `npm run dev` ile hot-reload testi

### 5. API Route'ları & Controller'lar
- [x] `UserController` (profil görüntüleme/güncelleme)
- [x] `JobController` (CRUD)
- [x] `ResumeController` (yükleme, listeleme, silme)
- [x] Route dosyaları (`api.php`) düzenlenmesi
- [x] Resource controller'lar için policy tanımları

### 6. Dosya Yönetimi
- [x] `storage/app/resumes` klasörü ve sembolik link
- [x] PDF / DOCX yükleme (validation dahil)
- [x] Dosya indirme / erişim endpoint'i
- [ ] Eski `uploads/` klasörünün Laravel storage'a taşınması

### 7. FastAPI Entegrasyonu
- [x] Laravel'den FastAPI'ye HTTP istemcisi (Guzzle / Laravel HTTP)
- [x] `AIService` sınıfı oluşturma (`app/Services/AIService.php`)
- [x] `/analyze` isteği: CV dosyasını FastAPI'ye ilet, sonucu kaydet
- [x] `/classify` isteği: Kategori tahmini
- [x] Hata yönetimi (FastAPI erişilemez olduğunda fallback)
- [x] `.env`'e `AI_SERVICE_URL` değişkeni eklenmesi

### 8. Frontend Sayfaları (Inertia + React)
- [x] Login / Register sayfaları
- [x] Dashboard (rol bazlı — İşveren / İş Arayan)
- [x] İş ilanları listesi (filtreleme + sayfalama)
- [x] İş ilanı detay sayfası (başvuru modalı dahil)
- [x] İlan oluştur / düzenle sayfaları (EMPLOYER)
- [x] CV yükleme formu (drag-drop + iş ilanına bağlama)
- [x] Analiz sonuçları sayfası (Özet / Beceriler / Ham veri tabs)
- [x] İşveren başvurular paneli
- [x] Profil sayfası (toggle + is_open_to_work)

## 9. Düzeltmeler ve eksik aksiyonları ekleme
- işverenlerin, başvuran adayların benzerlik/eşleşme yüzdesini görüntüleme
- bazı css hataları mesela ekranı ortalamıyor. mobil uyumluluğu vs yok.
- her noktası ingilizce olacak. tüm yazılar. ayrıca talentbridge değil KUBICV ismimiz.
- dashboard kısmı sadeleştirilebilir landing page eklenebilir.
- cv analiz etmeye exceptionlar eklenebilir. eğer api a bağlanamzsa işlem iptal edilir
- skeleton page eklenebilir.
- bazı yüklenmeler optimize edilebilir hızlı olması için.
- open to work açık ise iş ilanına uygun adaylar aratılabilir. bunun için indexleme veya başka işlemler düşünülebilir. hızlı olması lazım.
- cv yüklendiğinde otomatik olarak profile bilgiler eklenmeli.
- cv analiz edildiğinde yetenekleri düzgün çıkaramıyor. ayrıca sabit olarak eğitim, deneyim, dil, sertifika, referans gibi şeyler eklenebilir bunlar sabit olabilir.
- analiz etme kısmında özellikle classifaction modelinin daha stabil çalışması için cv ingilizceye çevrilip onun üstünden işlemler döndürülebilir.
- ilan oluşturmada gereksiz yerler kırpılabilir.
- gerekli yerlere örneğin iş ilanlarında veya başvuranlarda paging eklenebilir. (iş ilanları için infinity scroll mantığında sonsuza kadar aşağıya kaydırma diğerinde ise klasik pagination yani butonlarla yönetilebilir arama/filtereleme eklenebilir )
- siteye dil seçeneği getirtilebilir(ing ve türkçe yeterli olacaktır.)
- tasarım/renk üzerine düşünülebilir
- karanlık/aydınlık tema seçeneği getirtilebilir
- duyuru, mülakat daveti, test gönderme gibi işlemler mail servisi ile gönderilebilir,
- site üzerinden test, mülakat oluşturulması istenebilir. (manuel veya ai önerisi)

> **Kural:** Her seferinde yalnızca **1 alt başlık** tamamlanır. Bir sonraki adıma onay olmadan geçilmez.
