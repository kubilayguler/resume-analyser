# Core & Frontend Backend (PHP / Laravel)

- **Dizin:** `/laravel-backend/`
- **Dil:** PHP 8.2+
- **Framework:** Laravel 12.0
- **Frontend Mimarisi:** Inertia.js (Vue/React UI Entegrasyonu)

## Temel Görevler
- Sistemdeki tüm aktörlerin (Kullanıcı, İşveren vb.) Authentication & Authorization süreçleri (Laravel Sanctum).
- Ana verilerin (Jobs, Resumes, Users, Assessments, Interviews) PostgreSQL/MySQL üzerinde yönetilmesi.
- CV (PDF, DOCX) dosyalarının okunup ham metinlerine çevrilmesi. 
- Python API'si (FastAPI) ile haberleşen Service katmanları yazılması (AI yeteneklerini çağırma).
- Arayüz (Frontend) routing ve veri sağlama süreçleri (Inertia & Webpack/Vite üzerinden).

## Dizin Yapısı ve Modüller (Öne Çıkanlar)
- `app/Models/`: 
  - `User.php`, `Job.php`, `Resume.php` (Temel Modeller)
  - `Assessment.php`, `AssessmentQuestion.php`, `AssessmentSubmission.php` (Testler)
  - `InterviewAssignment.php`, `VideoInterview.php`, `InterviewQuestion.php`, `InterviewResponse.php` (Mülakat modülleri)
  - `Skill.php` (Yetenek verisi)
- `app/Policies/`: Authorization kuralları (`JobPolicy`, `ResumePolicy`).
- `routes/`: 
  - `api.php`: Mobil cihazlar veya external servisler için Sanctum API endpointleri.
  - `web.php`: Inertia.js üzerinden render edilen web rotaları.
- `app/Services/`: Python tarafı ile API iletişimi ve özel iş mantıklarının yazıldığı servis sınıfları (Eklenecek / Var olan).

## Bağımlılıklar Konsolu
```json
"inertiajs/inertia-laravel": "^2.0"
"phpoffice/phpword": "^1.1"
"smalot/pdfparser": "^2.12"
```

## Kurulum ve Çalıştırma
```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
npm run dev
```