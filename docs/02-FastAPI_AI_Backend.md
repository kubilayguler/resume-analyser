# AI & ML Backend (Python / FastAPI)

- **Dizin:** `/backend/`
- **Dil:** Python 3.x
- **Framework:** FastAPI
- **Port Numarası:** ~5000 (Geliştirme varsayılanı)

## Temel Görevler
- Makine Öğrenmesi (ML) modellerinin sunulması. Model dosyaları `/backend/files/` dizininden yüklenir (RF modeli, TF-IDF).
- LLM (Gemini) entegrasyonuyla mülakat soruları ve detaylı CV analizi sonuçları döndürülmesi.
- CV'lerin Metin benzerlik (Similarity) işlemlerinin hesaplanması (Cosine Similarity).

## Dizin Yapısı ve Modüller
- `main.py`: Uygulamanın giriş noktası (startup, routing vb.).
- `src/routers/`: FastAPI router'ları (`analyze.py`, `classification.py`, `questions.py`, `similarity.py`).
- `src/core/`: Temel ML model yönetimi (Model yükleme sınıfları, predict fonksiyonları).
- `src/config/`: Veritabanı (gerekirse) ve LLM / Gemini API bağlantı ayarları.
- `src/schemas/`: Pydantic ile validasyon için kullanılan Input/Output veri tipleri (`job.py`, `resume.py`, `user.py`).
- `src/service/`: Dosya okuma (`file_utils.py`) ve yardımcı iş süreçleri.
- `src/utils/`: Cosine similarity vs. gibi algoritma/hesaplama işlemleri.

## Kurulum ve Çalıştırma
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 5000
```