# Resume Analyser

Resume analizi ve iş eşleştirme sistemi.

## Docker ile Kurulum

### Gereksinimler

- Docker
- Docker Compose

### Projeyi Çalıştırma

1. Projeyi klonlayın veya indirin
2. Proje ana dizininde şu komutu çalıştırın:

```bash
docker-compose up -d
```

Bu komut üç servisi başlatacaktır:
- **Database (PostgreSQL)**: Port 5432
- **Backend (Flask API)**: Port 5000
- **Frontend (Next.js)**: Port 3000

### İlk Kurulum

Veritabanı migration'larını çalıştırmak için:

```bash
docker-compose exec backend flask db upgrade
```

### Servislere Erişim

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **PostgreSQL**: localhost:5432

### Logları Görüntüleme

Tüm servislerin loglarını görüntülemek için:

```bash
docker-compose logs -f
```

Belirli bir servisin loglarını görüntülemek için:

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f db
```

### Servisleri Durdurma

```bash
docker-compose down
```

Veritabanı verilerini de silmek için:

```bash
docker-compose down -v
```

### Servisleri Yeniden Build Etme

Kodda değişiklik yaptığınızda:

```bash
docker-compose up -d --build
```

## Geliştirme Modu

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
flask run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Ortam Değişkenleri

`docker-compose.yml` dosyasında aşağıdaki değişkenleri özelleştirebilirsiniz:

### Backend
- `DATABASE_URL`: PostgreSQL bağlantı URL'i
- `JWT_SECRET_KEY`: JWT için gizli anahtar (üretim ortamında değiştirin!)

### Frontend
- `NEXT_PUBLIC_API_URL`: Backend API URL'i

## Üretim Ortamı

Üretim ortamında aşağıdaki değişiklikleri yapmanız önerilir:

1. `docker-compose.yml` dosyasında `JWT_SECRET_KEY` değerini güvenli bir değerle değiştirin
2. PostgreSQL şifresini güçlü bir şifreyle değiştirin
3. Gerekirse SSL/TLS sertifikaları ekleyin
4. Nginx veya benzeri bir reverse proxy kullanın

## Sorun Giderme

### Port çakışması
Eğer portlar kullanımdaysa, `docker-compose.yml` dosyasında port numaralarını değiştirebilirsiniz.

### Veritabanı bağlantı hatası
Backend başlamadan önce veritabanının hazır olduğundan emin olun. `healthcheck` yapılandırması bunu sağlar.

### Container'ları yeniden başlatma
```bash
docker-compose restart backend
docker-compose restart frontend
```
