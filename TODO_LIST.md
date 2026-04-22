# 🚀 AI Destekli İşe Alım Platformu - Geliştirme ve İş Akış Yol Haritası

Bu döküman, platformun teknik borçlarını gidermek, kullanıcı deneyimini profesyonel seviyeye taşımak ve AI entegrasyonlarını uçtan uca yönetmek için hazırlanan resmi iş akış listesidir.

---

## 1. İşveren Paneli ve Aday Yönetimi (ATS)

### 1.1. Gelişmiş Eşleşme ve Aday Havuzu (Sourcing)
- [x] **Eşleşme Entegrasyonu:** Mevcut benzerlik algoritmasının ilan detay sayfasındaki aday listesine (progress bar/badge) entegre edilmesi.
- [x] **"Uygun Aday Bul" Modülü:**
    - [x] **Vektörel Arama:** `Open to Work` statüsündeki adayların yetkinliklerini vektör tabanlı (embeddings) indeksleyerek ilana en yakın sonuçların milisaniyeler içinde getirilmesi.
    - [x] **Filtreleme:** İndekslenmiş veriler üzerinden lokasyon, maaş ve anahtar yetenek bazlı anlık sorgulama.
- [ ] **Performans:** Büyük veri setlerinde akıcı deneyim için bir indeksleme yapısının kurgulanması.

### 1.2. Değerlendirme ve Mülakat Süreçleri
- [ ] **Süreç Atama:** İşverenlerin aday kartı üzerinden tek tıkla "Teknik Test", "Envanter" veya "Mülakat Daveti" tetikleyebilmesi.
- **Video Mülakat Teknik İş Akışı:**
    - [x] **Pre-flight Check:** Bağlantı öncesi mikrofon, kamera izni ve hoparlör test aşaması.
    - [ ] **Bağlantı Denetimi:** WebRTC/API üzerinden anlık paket kaybı (packet loss) ve gecikme (latency) takibi.
    - [ ] **Kayıt Validasyonu:** Cevap kaydedilirken `is_recording: true` flag'inin doğrulanması ve yükleme sonunda `checksum` kontrolü ile verinin tam ulaştığının teyidi.
    - [x] **Hata Yönetimi:** Kesinti anında lokal depolama (indexedDB) ile verinin korunması ve bağlantı sağlandığında kaldığı yerden devam etmesi.

---

## 2. Aday Deneyimi (Candidate Journey)

### 2.1. Takip ve Bildirim Merkezi
- [ ] **Başvurularım Sayfası:** Adayın dahil olduğu süreçleri, yaklaşan mülakatlarını ve atanmış testlerini tek ekrandan yönetebileceği dashboard.
- [ ] **Real-time Bildirim:** Süreç değişikliklerinde (Red, Davet, Test) site içi anlık uyarılar ve e-posta tetiklemeleri.

### 2.2. Akıllı Profil ve CV Analizi
- **Otomatik Parsing:**
    - [ ] **Alan Eşleme:** CV'deki metin bloklarının NLP ile ayrıştırılarak; Eğitim, Deneyim, Dil, Sertifika ve Referans tablolarına otomatik dağıtılması.
    - [x] **Skills (Yetenek) Çıkarımı:** Metinden teknik yeteneklerin çıkarılarak "Yetenekler" kısmına tag olarak eklenmesi.
- [ ] **UI Temizliği:** Karmaşıklığı önlemek adına "Details" alanının kaldırılması, profilin sabit ve yapılandırılmış alanlar üzerinden kurgulanması.

---

## 3. Başvuru İş Akışları (Application Workflows)

### 3.1. Dinamik Başvuru Modelleri
- [ ] **Hızlı Başvuru:** Adayın mevcut profilini veya sistemdeki kayıtlı CV'sini seçerek tek tıkla başvurabilmesi.
- [ ] **Adımlı Başvuru (Stepper):** İşveren tercihine göre zorunlu tutulan adımlı form yapısı (Kişisel Bilgi -> CV Analizi -> Ek Sorular).
- [x] **CV Profilizasyonu:** Yüklenen CV'nin anlık analiz edilip profil verileriyle anlamlandırılması ve eksik kısımların kullanıcıya onaylatılması.

---

## 4. Teknik Altyapı ve UI/UX Standartları

### 4.1. Global Bileşen Standartları
- **Merkezi Alert Sistemi:** 
    - [x] **Konumlandırma:** `top-center` (üst orta), hiyerarşik olarak en üst katman (`z-index: 9999`).
    - [x] **Tipoloji:** Success, Error, Warning ve Info durumları için renk kodlu ve erişilebilir (ARIA) uyarılar.
- **Veri Listeleme:**
    - [ ] **İlanlar Sayfası:** Infinite Scroll (Sonsuz Kaydırma) ile performanslı listeleme.
    - [x] **Başvuru Listeleri:** Klasik Pagination (Sayfalama) ile detaylı filtreleme ve arama yönetimi.

### 4.2. Geliştirici Kontrol Listesi
- [x] Sayfalama durumunun (page index) URL üzerinden takip edilmesi.
- [x] Video mülakatlarda "cevap kaydedildi" bilgisinin asenkron olarak doğrulanması.
- [x] CV analizi sonrası "Skills" alanının null/boş gelme hatasının giderilmesi.
- [x] Profil doldurma aşamasında "alanları otomatik doldur" butonunun asenkron çalışması.
