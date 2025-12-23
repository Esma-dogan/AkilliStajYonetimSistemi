# JWT Secret Hatası Çözümü

## Sorun
"secretOrPrivateKey must have a value" hatası - JWT_SECRET backend tarafından okunamıyor.

## Çözüm

### 1. Backend'i Yeniden Başlatın
Backend terminal'inde:
- `Ctrl+C` ile durdurun
- Yeniden başlatın:
```bash
cd backend
npm run dev
```

### 2. .env Dosyasını Kontrol Edin
`backend/.env` dosyasında JWT_SECRET tanımlı olmalı:

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this-in-production-12345
```

### 3. .env Dosyası Doğru Yerde mi?
`backend/.env` dosyası `backend` klasöründe olmalı, kök dizinde değil.

### 4. Backend Loglarını Kontrol Edin
Backend başlatıldığında şu mesajları görmeli:
```
✅ Database connection established successfully.
✅ Database synced successfully.
🚀 Server is running on port 5000
```

Eğer hata görüyorsanız, hata mesajını paylaşın.

