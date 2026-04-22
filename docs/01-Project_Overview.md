# Proje Genel Özeti (Project Overview)

## Hedef
Bu proje (Resume Analyser), kullanıcıların özgeçmişlerini analiz eden, iş ilanları ile eşleştiren ve mülakat soruları üreten bir **Yapay Zeka Destekli İşe Alım (ATS) ve Kariyer Yönetimi Sistemidir**.

## Mimari
Sistem **Mikroservis benzeri** ayrıştırılmış bir yapıda iki ana backend projesinden oluşmaktadır:

1. **AI / ML Backend (Python / FastAPI)** - `backend/` klasörü
   - Özgeçmiş sınıflandırma (Random Forest & TF-IDF Vectorizer modelleri)
   - CV Analizi ve AI destekli mülakat soruları üretimi (Gemini API / LLM kullanımı)
   - Metin/Vektörel benzerlik hesaplama (Resume vs. Job matching)

2. **Core App & Database Backend (PHP / Laravel)** - `laravel-backend/` klasörü
   - Kullanıcı yetkilendirme (Sanctum)
   - Veritabanı ve ilişki yönetimi (PostgreSQL/MySQL + Eloquent ORM)
   - İş İlanları, Özgeçmişler, Değerlendirmeler ve Mülakatların CRUD işlemleri
   - PDF/Word özgeçmişlerin dosya işleme ve parse adımları (smalot/pdfparser, phpoffice/phpword)
   - Frontend servis (Inertia.js kullanılarak Vue/React ile entegre)

## Temel İş Akışı
1. Kullanıcı veya Şirket Laravel tarafına CV/PDF dosyası yükler.
2. Laravel uygulaması dosyanın içeriğini parse eder ve veritabanına kaydeder.
3. Laravel, gerekli AI süreçleri için (Sınıflandırma, Analiz, Eşleştirme) Python FastAPI backend'ine HTTP istekleri gönderir.
4. Python servisi sonucu üretip Laravel'e döner, Laravel datayı kendi ekranlarında (Inertia üzerinden) son kullanıcıya sunar.
