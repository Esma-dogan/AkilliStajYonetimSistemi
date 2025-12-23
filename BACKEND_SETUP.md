# Backend Kurulum ve Kullanım Kılavuzu

## ✅ Tamamlanan İşlemler

Backend altyapısı tamamen kuruldu ve frontend ile entegrasyona hazır hale getirildi.

### 📁 Oluşturulan Yapı

```
backend/
├── src/
│   ├── controllers/          # Request handlers
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── application.controller.js
│   │   ├── document.controller.js
│   │   ├── notification.controller.js
│   │   └── statistics.controller.js
│   ├── services/             # Business logic
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── application.service.js
│   │   ├── document.service.js
│   │   ├── notification.service.js
│   │   └── statistics.service.js
│   ├── models/               # Sequelize models
│   │   ├── User.js
│   │   ├── Application.js
│   │   ├── Document.js
│   │   ├── Notification.js
│   │   ├── StudentAdvisor.js
│   │   └── index.js
│   ├── routes/               # API routes
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── application.routes.js
│   │   ├── document.routes.js
│   │   ├── notification.routes.js
│   │   └── statistics.routes.js
│   ├── middleware/           # Custom middleware
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── utils/                # Utility functions
│   │   ├── jwt.js
│   │   ├── password.js
│   │   └── validation.js
│   └── database/             # Database config
│       ├── config.js
│       └── seed.js
├── server.js                 # Entry point
├── package.json
└── README.md
```

## 🚀 Hızlı Başlangıç

### 1. Bağımlılıkları Yükle

```bash
cd backend
npm install
```

### 2. Ortam Değişkenlerini Ayarla

`backend` klasöründe `.env` dosyası oluşturun:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=staj_yonetim
DB_USER=root
DB_PASSWORD=sifreniz

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production-12345
JWT_REFRESH_EXPIRES_IN=30d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

FRONTEND_URL=http://localhost:5173
```

### 3. MySQL Veritabanını Oluştur

```sql
CREATE DATABASE staj_yonetim CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Backend'i Başlat

```bash
npm run dev
```

### 5. Veritabanını Seed Et (İsteğe Bağlı)

```bash
npm run seed
```

Bu komut demo kullanıcıları ve test verilerini oluşturur.

## 📊 Veritabanı Şeması

### Users Tablosu
- Tüm kullanıcılar (admin, student, advisor, company)
- Rol bazlı özel alanlar (studentId, companyName, title)
- Onay ve aktif durumu

### Applications Tablosu
- Staj başvuruları
- Çoklu onay sistemi (company, advisor, admin)
- Durum takibi (pending, approved, rejected, completed, cancelled)

### Documents Tablosu
- Yüklenen dosyalar (CV, rapor, sertifika)
- Application ile ilişkili

### Notifications Tablosu
- Kullanıcı bildirimleri
- Tip bazlı (application, approval, rejection, system)

### StudentAdvisors Tablosu
- Öğrenci-danışman ilişkisi (junction table)

## 🔐 Güvenlik Özellikleri

- ✅ JWT authentication
- ✅ bcrypt password hashing
- ✅ Role-based access control (RBAC)
- ✅ Helmet.js security headers
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Input validation (Joi)
- ✅ SQL injection koruması (Sequelize)

## 🔄 Frontend Entegrasyonu

Frontend'te `src/utils/api.js` dosyası oluşturuldu ve Login sayfası güncellendi.

API çağrıları için:

```javascript
import api from '../utils/api'

// Login
const data = await api.login(email, password)

// Başvuru oluştur
await api.createApplication(applicationData)

// Başvuruları listele
const applications = await api.getApplications()
```

## 📝 API Endpoints Özeti

### Auth
- `POST /api/auth/register` - Kullanıcı kaydı
- `POST /api/auth/login` - Giriş
- `POST /api/auth/refresh` - Token yenile
- `POST /api/auth/logout` - Çıkış
- `GET /api/auth/me` - Mevcut kullanıcı

### Applications
- `POST /api/applications` - Başvuru oluştur
- `GET /api/applications` - Başvuruları listele
- `GET /api/applications/:id` - Başvuru detayı
- `PATCH /api/applications/:id/status` - Durum güncelle

### Documents
- `POST /api/documents/upload` - Dosya yükle
- `GET /api/documents` - Dosyaları listele
- `GET /api/documents/:id/download` - Dosya indir
- `DELETE /api/documents/:id` - Dosya sil

### Notifications
- `GET /api/notifications` - Bildirimleri listele
- `PATCH /api/notifications/:id/read` - Okundu işaretle
- `PATCH /api/notifications/read-all` - Tümünü okundu işaretle

### Statistics
- `GET /api/statistics` - İstatistikler (role göre)

Detaylı API dokümantasyonu için `backend/README.md` dosyasına bakın.

## ⚠️ Önemli Notlar

1. **Production'da** `.env` dosyasındaki JWT secret'ları güçlü random string'lerle değiştirin
2. **Database sync** sadece development'ta kullanılır, production'da migration kullanın
3. **File uploads** `backend/uploads` klasörüne kaydedilir, bu klasörü git'e eklemeyin
4. **CORS** ayarlarını production'da gerçek frontend URL'inize göre güncelleyin

## 🐛 Sorun Giderme

### Veritabanı bağlantı hatası
- MySQL servisinin çalıştığından emin olun
- `.env` dosyasındaki DB bilgilerini kontrol edin
- Veritabanının oluşturulduğundan emin olun

### Port zaten kullanılıyor
- `.env` dosyasında PORT'u değiştirin veya
- Kullanılan porttaki servisi durdurun

### Token hatası
- JWT_SECRET'ın `.env` dosyasında tanımlı olduğundan emin olun
- Token'ın süresi dolmuş olabilir, yeniden giriş yapın

## 📞 Destek

Sorun yaşarsanız:
1. `backend/README.md` dosyasını inceleyin
2. Console loglarına bakın
3. Database connection'ı kontrol edin

