# Akıllı Staj Yönetim Sistemi - Backend API

Node.js, Express.js ve MySQL kullanılarak geliştirilmiş RESTful API servisi.

## 🚀 Özellikler

- ✅ JWT tabanlı authentication
- ✅ Role-based access control (RBAC)
- ✅ RESTful API mimarisi
- ✅ MySQL veritabanı (Sequelize ORM)
- ✅ File upload desteği
- ✅ Notification sistemi
- ✅ İstatistik ve raporlama
- ✅ Chatbot sistemi (OpenAI entegrasyonlu, fallback desteği)
- ✅ Güvenlik middleware'leri (Helmet, CORS, Rate Limiting)

## 📋 Gereksinimler

- Node.js (v18 veya üzeri)
- MySQL (v8.0 veya üzeri)
- npm veya yarn

## 🛠️ Kurulum

### 1. Bağımlılıkları Yükle

```bash
cd backend
npm install
```

### 2. Ortam Değişkenlerini Ayarla

`.env` dosyası oluşturun (`.env.example` dosyasını referans alın):

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=staj_yonetim
DB_USER=root
DB_PASSWORD=

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production
JWT_REFRESH_EXPIRES_IN=30d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=10485760

FRONTEND_URL=http://localhost:5173

# OpenAI Chatbot (Opsiyonel - yoksa basit chatbot kullanılır)
OPENAI_API_KEY=sk-your-openai-api-key-here
```

### 3. MySQL Veritabanını Oluştur

```sql
CREATE DATABASE staj_yonetim CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Veritabanını Başlat ve Seed Et

```bash
# Development modunda otomatik sync
npm run dev

# Veya manuel seed
npm run seed
```

## 🏃 Çalıştırma

### Development

```bash
npm run dev
```

### Production

```bash
npm start
```

Server `http://localhost:5000` adresinde çalışacaktır.

## 📚 API Endpoints

### Authentication

- `POST /api/auth/register` - Kullanıcı kaydı
- `POST /api/auth/login` - Giriş yap
- `POST /api/auth/refresh` - Token yenile
- `POST /api/auth/logout` - Çıkış yap
- `GET /api/auth/me` - Mevcut kullanıcı bilgisi

### Users

- `GET /api/users` - Tüm kullanıcıları listele (Admin)
- `GET /api/users/:id` - Kullanıcı detayı (Admin)
- `PUT /api/users/:id` - Kullanıcı güncelle (Admin)
- `DELETE /api/users/:id` - Kullanıcı sil (Admin)
- `PATCH /api/users/:id/approve` - Kullanıcı onayla (Admin)
- `PUT /api/users/profile` - Profil güncelle

### Applications

- `POST /api/applications` - Staj başvurusu oluştur (Student)
- `GET /api/applications` - Başvuruları listele
- `GET /api/applications/:id` - Başvuru detayı
- `PATCH /api/applications/:id/status` - Başvuru durumu güncelle

### Documents

- `POST /api/documents/upload` - Dosya yükle
- `GET /api/documents` - Dosyaları listele
- `GET /api/documents/:id` - Dosya detayı
- `GET /api/documents/:id/download` - Dosya indir
- `DELETE /api/documents/:id` - Dosya sil

### Notifications

- `GET /api/notifications` - Bildirimleri listele
- `GET /api/notifications/unread-count` - Okunmamış bildirim sayısı
- `GET /api/notifications/:id` - Bildirim detayı
- `PATCH /api/notifications/:id/read` - Bildirimi okundu işaretle
- `PATCH /api/notifications/read-all` - Tümünü okundu işaretle
- `DELETE /api/notifications/:id` - Bildirim sil

### Chat

- `POST /api/chat/message` - Chatbot mesajı gönder

### Statistics

- `GET /api/statistics` - İstatistikler (role göre)
- `GET /api/statistics/trend` - Başvuru trendi (Admin)

## 🔐 Roller ve Yetkiler

### Admin
- Tüm kullanıcıları yönetir
- Firma ve danışman onaylar
- Sistem istatistiklerini görüntüler
- Tüm başvuruları görüntüler

### Student
- Profil oluşturur/günceller
- Staj başvurusu yapar
- Başvurularını takip eder
- Dosya yükler
- Bildirimleri görüntüler

### Company
- Staj başvurularını görüntüler
- Başvuruları onaylar/reddeder
- İstatistikleri görüntüler

### Advisor
- Öğrenci başvurularını görüntüler
- Başvuruları onaylar/reddeder
- İstatistikleri görüntüler

## 📝 Request/Response Formatları

### Login Request

```json
POST /api/auth/login
{
  "email": "ogrenci@staj.com",
  "password": "123456"
}
```

### Login Response

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Ahmet Yılmaz",
      "email": "ogrenci@staj.com",
      "role": "student"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message"
}
```

## 🤖 Chatbot

Sistem OpenAI entegrasyonlu bir chatbot içerir. OpenAI API key'i `.env` dosyasına `OPENAI_API_KEY` olarak eklenmelidir.

**Özellikler:**
- OpenAI GPT-3.5-turbo modeli kullanır
- Türkçe cevap üretir
- Staj yönetim sistemi odaklı asistan davranışı
- OpenAI hata durumunda otomatik fallback (basit chatbot)
- Kullanıcı rolüne göre özelleştirilmiş cevaplar

**Kullanım:**
```bash
# OpenAI API key'i olmadan da çalışır (basit chatbot kullanır)
# OpenAI API key'i eklemek için .env dosyasına ekleyin:
OPENAI_API_KEY=sk-your-api-key-here
```

## 🔒 Güvenlik

- JWT token authentication
- bcrypt password hashing
- Helmet.js security headers
- CORS configuration
- Rate limiting
- Input validation (Joi)
- SQL injection koruması (Sequelize)

## 📁 Proje Yapısı

```
backend/
├── src/
│   ├── controllers/     # Request handlers
│   ├── services/        # Business logic
│   ├── models/          # Sequelize models
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── utils/           # Utility functions
│   └── database/        # Database config & seeds
├── uploads/             # Uploaded files
├── server.js            # Entry point
└── package.json
```

## 🧪 Test Kullanıcıları (Seed sonrası)

- **Admin**: admin@staj.com / 123456
- **Advisor**: danisman@staj.com / 123456
- **Company**: firma@staj.com / 123456
- **Student**: ogrenci@staj.com / 123456

## 📄 License

ISC

