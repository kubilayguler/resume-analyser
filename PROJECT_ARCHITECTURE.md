# Proje Genel Mimarisi (Resume Analyser)

Bu dosya projenin mimari yapısını, kullanılan teknolojileri ve bileşenler arası ilişkileri özetler. Sonraki oturumlar için bir "hafıza" (memory) referansı olarak kullanılmalıdır.

## 1. Sistemin Genel Yaklaşımı
Proje, ATS (Applicant Tracking System - İşe Alım Sistemi) özellikleri taşıyan yapay zeka destekli bir platformdur. Kullanıcıların CV'lerini alır, analiz eder, iş ilanları ile eşleştirme seviyelerini (similarity) ölçer ve yapay zeka destekli mülakat soruları üretir.

Sistem, görev bütünlüğünü sağlamak adına mikroservis mimarisine benzeyen ayrıştırılmış **iki farklı backend** üzerinden yürütülür:
1. **Veri ve İş Akışı Yönetimi (Core App):** PHP (Laravel) tabanlıdır.
2. **Yapay Zeka ve ML Servisleri (AI App):** Python (FastAPI) tabanlıdır.

---

## 2. Core & Frontend Backend (`laravel-backend/`)
Sistemin ana kalbidir. Kullanıcıların etkileşime girdiği, iş ilanlarının yayınlandığı, CV'lerin saklandığı ana yuvadır.

- **Dil/Framework:** PHP 8.2+ / Laravel 12.0
- **Frontend Mimarisi:** Inertia.js kullanılarak Vue/React altyapısıyla entegre monolitik SPA (Single Page Application).
- **Temel Sorumluluklar:**
  - **Yetkilendirme:** Laravel Sanctum kullanılarak Authentication ve Authorization süreçleri yönetilir. Role tabanlı erişim (Admin, Şirket, Aday) bulunur.
  - **Veritabanı Yönetimi:** PostgreSQL/MySQL üzerinde çalışan Eloquent ORM. Kritik veriler (Kullanıcılar, Özgeçmişler, İş İlanları, Mülakatlar ve Testler) burada tutulur.
  - **Dosya İşleme:** Kullanıcılar tarafından yüklenen PDF veya DOCX formatındaki özgeçmişler, PHP kütüphaneleri (`smalot/pdfparser`, `phpoffice/phpword`) aracılığıyla ham metne dönüştürülür.
  - **Uzak Servis Entegrasyonu:** CV sınıflandırma, analiz ve eşleştirme gibi karmaşık yapay zeka işlemleri için Python FastAPI servisine iç HTTP istekleri atılır.

---

## 3. AI & ML Backend (`backend/`)
Makine öğrenmesi modellerini üzerinde barından, sadece AI ve doğal dil işleme odaklı çalışan backend servisidir.

- **Dil/Framework:** Python 3.x / FastAPI
- **Temel Sorumluluklar:**
  - **Kategori Tahmini (Classification):** Yüklenen CV metni üzerinden `RandomForest` modeli (ve `TF-IDF Vectorizer`) kullanılarak adayın uzmanlık kategorisini tahmin eder. Bu modeller `/backend/files/` dizininden yüklenir.
  - **CV Analizi (LLM Entegrasyonu):** Gemini AI vb. LLM entegrasyonlarıyla aday CV'sini detaylı analiz edip çıkarımlar yapar (Zayıf/Güçlü yönler vb.).
  - **Soru Üretimi:** İş ilanı veya herhangi bir konuya göre spesifik, dinamik mülakat/test soruları (Open Text, Multiple Choice) oluşturur.
  - **Similarity (Eşleştirme):** Adayın CV verileri ile iş tanımı vektörleştirilip **Cosine Similarity** metriği ile karşılaşırılarak skor elde edilir.

---

## 4. İletişim Akışı (Workflow)
Örnek bir Resume inceleme döngüsü:
1. Kullanıcı veya işveren `laravel-backend` arayüzüne CV'sini (PDF) yükler.
2. Laravel dosyayı okur (`pdfparser`), metni ayrıştırır ve veritabanına kaydeder.
3. Laravel, elde edilen CV metnini `backend/` servisine (FastAPI) gönderir (`/predict-category` veya `/analyze` endpoint'leri).
4. Python servisi ML modelleri ve LLM kullanarak CV verisini anlamlandırır, kategorize eder ve analiz sonucunu JSON olarak Laravel'e döndürür.
5. Laravel dönen yapay zeka sonuçlarını alır, kendi DB'sine entegre eder ve Inertia üzerinden son kullanıcıya (UI) gösterir.