# Frontend-Backend Entegrasyon Kılavuzu

## 🚀 Hızlı Başlangıç

### 1. Backend'i Başlat

```bash
cd backend
npm install
# .env dosyasını düzenleyin (MySQL bilgilerinizi girin)
npm run dev
```

Backend `http://localhost:5000` adresinde çalışacaktır.

### 2. Frontend'i Başlat

```bash
# Ana dizinde
npm install
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışacaktır.

### 3. Veritabanını Hazırla

MySQL'de veritabanını oluşturun:

```sql
CREATE DATABASE staj_yonetim CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Backend başlatıldığında otomatik olarak tablolar oluşturulacaktır. Seed verileri için:

```bash
cd backend
npm run seed
```

## 📝 API Entegrasyonu

Frontend'te API çağrıları için `src/utils/api.js` dosyası kullanılmaktadır. 

### Örnek Kullanım

```javascript
import api from '../utils/api'

// Login
const response = await api.login(email, password)

// Başvuru oluştur
const application = await api.createApplication({
  companyId: 1,
  position: 'Yazılım Geliştirme Stajyeri',
  companyName: 'TechCorp A.Ş.',
  startDate: '2024-06-15',
  endDate: '2024-08-15'
})
```

## 🔧 Ortam Değişkenleri

Frontend için `vite.config.js` veya `.env` dosyasına ekleyin:

```env
VITE_API_URL=http://localhost:5000/api
```

## ✅ Test Kullanıcıları

Seed sonrası:

- **Admin**: admin@staj.com / 123456
- **Advisor**: danisman@staj.com / 123456
- **Company**: firma@staj.com / 123456
- **Student**: ogrenci@staj.com / 123456

## 🔄 Güncellenecek Frontend Sayfaları

Login sayfası güncellendi. Diğer sayfalar da benzer şekilde `api.js` kullanarak güncellenebilir:

- `src/pages/Profile.jsx` - Profil güncelleme
- `src/pages/CreateApplication.jsx` - Başvuru oluşturma
- `src/pages/MyApplications.jsx` - Başvuruları listeleme
- `src/pages/UploadDocuments.jsx` - Dosya yükleme
- `src/pages/Notifications.jsx` - Bildirimler
- `src/pages/Dashboard.jsx` - İstatistikler

## 📚 API Endpoints

Detaylı API dokümantasyonu için `backend/README.md` dosyasına bakın.

