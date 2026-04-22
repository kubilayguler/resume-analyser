# Resume Analysis API (FastAPI)

Yapay zeka tabanlı CV analiz ve iş kategorisi tahmin servisi.

## Endpointler

| Method | Path | Açıklama |
|--------|------|----------|
| GET | `/` | Servis durumu |
| POST | `/predict-category` | CV metninden kategori tahmini (Random Forest) |
| POST | `/analyze` | CV dosyasını analiz et (Gemini AI + skor) |

Tam interaktif dokümantasyon: `http://localhost:5000/docs`

---

## Gereksinimler

- Python 3.11+
- `.env` dosyası (aşağıya bakınız)

### `.env` örneği

```
OPENROUTER_API_KEY=your_openrouter_api_key
```

---

## Yerel Geliştirme

```bash
# 1. Sanal ortam
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # Linux/macOS

# 2. Bağımlılıkları kur
pip install -r requirements.txt

# 3. Servisi başlat  (.env içindeki APP_PORT değişkenini okur)
python main.py
```

Uygulama `http://localhost:5000` adresinde çalışmaya başlar.

---

## Docker ile Çalıştırma

```bash
# Proje kökünden (docker-compose.yml dizini)
docker compose up --build
```

Servis yine `http://localhost:5000` üzerinden erişilebilir.

---

## Proje Yapısı

```
backend/
├── main.py                  # FastAPI uygulama giriş noktası
├── requirements.txt
├── Dockerfile
├── files/                   # ML model dosyaları (.pkl)
├── uploads/                 # Geçici CV yüklemeleri
└── src/
    ├── routers/
    │   ├── analyze.py       # /analyze endpoint
    │   └── classification.py# /predict-category endpoint
    ├── core/
    │   └── ml_models.py     # Random Forest + TF-IDF yükleyici
    ├── config/
    │   ├── database.py      # Async SQLAlchemy (opsiyonel)
    │   └── gemini.py        # Google Gemini istemcisi
    ├── service/
    │   └── file_utils.py    # PDF/DOCX metin çıkarımı
    └── utils/
        └── similarity.py    # CV–ilan eşleşme skoru
```
