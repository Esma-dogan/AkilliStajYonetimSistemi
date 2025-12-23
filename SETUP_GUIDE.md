# 🚀 Proje Kurulum Adımları

## ✅ Adım 1: Veritabanı Hazır ✓
MySQL 3306 portunda çalışıyor.

## 📋 Adım 2: Veritabanını Oluştur

MySQL'de (phpMyAdmin veya MySQL Workbench) şu SQL'i çalıştırın:

```sql
CREATE DATABASE staj_yonetim CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**VEYA** phpMyAdmin'de:
1. http://localhost/phpmyadmin açın
2. "New" (Yeni) butonuna tıklayın
3. Database name: `staj_yonetim`
4. Collation: `utf8mb4_unicode_ci`
5. "Create" (Oluştur) butonuna tıklayın

## ⚙️ Adım 3: Backend Ortam Değişkenlerini Ayarla

`backend` klasöründe `.env` dosyası oluşturun:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=staj_yonetim
DB_USER=root
DB_PASSWORD=

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production-12345
JWT_REFRESH_EXPIRES_IN=30d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

FRONTEND_URL=http://localhost:5173
```

**ÖNEMLİ:** Eğer MySQL root şifreniz varsa, `DB_PASSWORD=` satırına şifrenizi yazın.

## 📦 Adım 4: Backend Bağımlılıklarını Yükle

Terminal'de `backend` klasörüne gidin ve:

```bash
cd backend
npm install
```

Bu işlem birkaç dakika sürebilir.

## 🗄️ Adım 5: Backend'i Başlat (Tablo Oluşturma)

Backend ilk başlatıldığında otomatik olarak tabloları oluşturacak:

```bash
npm run dev
```

**Beklenen Çıktı:**
```
✅ Database connection established successfully.
✅ Database synced successfully.
🚀 Server is running on port 5000
📝 Environment: development
```

Eğer hata alırsanız, `.env` dosyasındaki veritabanı bilgilerini kontrol edin.

## 🌱 Adım 6: Demo Verileri Yükle (İsteğe Bağlı)

Yeni bir terminal açın ve:

```bash
cd backend
npm run seed
```

Bu komut demo kullanıcıları ve test verilerini oluşturur:
- Admin: admin@staj.com / 123456
- Advisor: danisman@staj.com / 123456
- Company: firma@staj.com / 123456
- Student: ogrenci@staj.com / 123456

## 🎨 Adım 7: Frontend'i Hazırla

Ana dizinde (backend'in bir üst klasöründe):

```bash
# Ana dizinde
npm install
```

## 🌐 Adım 8: Frontend'i Başlat

Yeni bir terminal açın (backend çalışırken):

```bash
# Ana dizinde
npm run dev
```

Frontend `http://localhost:5173` adresinde açılacak.

## ✅ Adım 9: Test Et

1. Tarayıcıda `http://localhost:5173` açın
2. Login sayfasında demo hesaplardan biriyle giriş yapın:
   - **Öğrenci:** ogrenci@staj.com / 123456
   - **Admin:** admin@staj.com / 123456

## 🔍 Sorun Giderme

### Backend başlamıyor?
- `.env` dosyasının `backend` klasöründe olduğundan emin olun
- MySQL'in çalıştığını kontrol edin
- Port 5000'in boş olduğundan emin olun

### Veritabanı bağlantı hatası?
- `.env` dosyasındaki `DB_PASSWORD` doğru mu?
- Veritabanı adı `staj_yonetim` olarak oluşturuldu mu?
- MySQL'in 3306 portunda çalıştığını kontrol edin

### Frontend bağlanamıyor?
- Backend'in çalıştığını kontrol edin (`http://localhost:5000/health`)
- CORS hatası alıyorsanız, backend `.env` dosyasında `FRONTEND_URL` doğru mu?

## 📝 Sonraki Adımlar

1. ✅ Backend çalışıyor
2. ✅ Frontend çalışıyor
3. ✅ Login yapabiliyorsunuz

Artık sistemi kullanmaya başlayabilirsiniz! 🎉

