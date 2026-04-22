# Proje API Envanteri

Bu belge projenin sağladığı hem Core (Laravel) hem de AI (FastAPI) endpointlerini içermektedir. Sonraki geliştirmeler için referans ve hafıza belgesidir.

---

## 1. Core & Frontend API (Laravel Yönlendiricileri)
Dosya: `laravel-backend/routes/api.php`
Base URL: `<laravel_host>/api/`

### 1.1. Auth (Kimlik Doğrulama)
- `POST /auth/register` : Yeni kullanıcı kaydı.
- `POST /auth/login` : Kullanıcı girişi (Token oluşturur).
- `POST /auth/logout` : [Auth] Oturumu kapatır (Token imhası).
- `GET /auth/me` : [Auth] Oturum açmış olan kullanıcının bilgilerini getirir.

### 1.2. Users (Kullanıcı İşlemleri)
- `GET /users/{user}` : Spesifik bir kullanıcının (public) profil detaylarını getirir.
- `GET /users/profile` : [Auth] Kendi profilini getirir.
- `PUT /users/profile` : [Auth] Kendi profil bilgilerini günceller.

### 1.3. Jobs (İş İlanları)
- `GET /jobs` : Sistemdeki iş ilanlarının filtrelenmiş listesini getirir (Public read).
- `GET /jobs/{job}` : Bir iş ilanının tüm detaylarını getirir (Public read).
- `GET /jobs/my` : [Auth] İlan yayınlayan(şirket) kullanıcının kendi ilanlarını getirir.
- `POST /jobs` : [Auth] Yeni bir iş ilanı oluşturur.
- `PUT /jobs/{job}` : [Auth] Var olan iş ilanını günceller.
- `DELETE /jobs/{job}` : [Auth] İş ilanını siler.
- `GET /jobs/{job}/applicants` : [Auth] Bu ilana başvuran adayları / eşleşenleri getirir.

### 1.4. Resumes (Özgeçmiş İşlemleri)
Tümü `auth:sanctum` koruması altındadır.
- `GET /resumes/` : Kullanıcının CV'lerini getirir.
- `POST /resumes/` : Sisteme yeni bir CV/Özgeçmiş dosyası yükler.
- `GET /resumes/general` : Sisteme yüklenmiş genel CV listesi (iş ilanından bağımsız).
- `GET /resumes/job/{jobId}` : Spesifik bir iş ilanı için gönderilen/işlenen CV'ler.
- `GET /resumes/{resume}` : Özgeçmişin detaylarını (ve analizini) getirir.
- `DELETE /resumes/{resume}` : Özgeçmişi sistemden siler.
- `GET /resumes/{resume}/download` : Özgeçmiş dosyasını (PDF/Word) indirir.
- `POST /resumes/{resume}/analyze` : Kayıtlı CV için analiz + sınıflandırma talep eder (Python Backend'ini tetikler).

---

## 2. AI & ML API (FastAPI Router'ları)
Dosya: `backend/main.py` ve `src/routers/` dizini.
Base URL: `<fastapi_host>:<port>` (Örn: 5000)

### 2.1. Genel ve Sağlık Kontrolü
- `GET /` : API durum bilgisini, dokümantasyon adresini (`/docs`) ve `classification_model_loaded` durumunu döner.

### 2.2. Kategori Tahmini (Classification)
- `POST /predict-category` :
  - **Girdi:** Resume metni (`{ "text": "Mühendislik mezunuyum..." }`)
  - **İşlem:** Yüklenmiş olan ML (RandomForest/TF-IDF) modelleri ile metni sınıflandırır.
  - **Çıktı:** Puanlı kategori, örn: `{ "category": "Software Engineer" }`

### 2.3. LLM Destekli CV Analizi (Analyze)
- `POST /analyze` :
  - **Girdi (Form-Data):** `cv_file` (PDF/DOCX) ve opsiyonel `job_description`.
  - **İşlem:** CV okunur, metni çıkartılır. Kategori tahmini yapılır ve Gemini LLM API üzerinden CV detaylıca analiz edilerek yapılandırılır.
  - **Çıktı:** CV Kategorisi, Analiz Raporu, Özet, Eşleşme Skoru (Eğer iş ilanı verildiyse) ve Vektör (Embedding).

### 2.4. Soru Üretimi (Questions)
- `POST /generate-questions` :
  - **Girdi:** `topic` VEYA (`job_title` ve `job_description`) ve istenen soru sayısı `count`.
  - **İşlem:** LLM (Gemini / OpenRouter) kullanarak mülakat, assesment vb. durumlar için çoktan seçmeli (Multiple Choice) ya da açık uçlu (Open Text) sorular üretir.
  - **Çıktı:** Üretilmiş soru listesi (Soru metni, tipleri, seçenekler, doğru cevap vb.)

### 2.5. Eşleştirme ve Benzerlik (Similarity)
- `POST /similarity` :
  - **Girdi:** `cv_analysis` (Önceki analiz datası JSON) ve `job_description` (İş ilanı metni).
  - **İşlem:** Adayın özellikleri ile iş ilanının beklentileri arasında *Cosine Similarity* ve *LLM karşılaştırma mantığı* kurarak uygunluk oranlarını detaylı bir şekilde saptar.
  - **Çıktı:** Match Results.
- `POST /similarity/embed-job` :
  - **Girdi:** Sadece `job_description`.
  - **İşlem:** Job description'ın metinsel vektörünü (embedding) döner. Sonraki aramaları hızlandırmak için kullanılır.