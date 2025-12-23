# Backend Bağlantı Hatası Çözümü

## "Failed to fetch" Hatası

Bu hata genellikle şu sebeplerden kaynaklanır:

### 1. Backend Çalışmıyor
**Kontrol:**
```bash
cd backend
npm run dev
```

Backend terminalinde şu mesajı görmelisiniz:
```
Server is running on port 5000
Database connected successfully
```

### 2. Backend Port'u Yanlış
`.env` dosyasında `PORT=5000` olduğundan emin olun.

### 3. CORS Hatası
`backend/.env` dosyasında:
```
FRONTEND_URL=http://localhost:5174
```

### 4. Token Problemi
- Tarayıcı Console'da (F12) Application > Local Storage'da `token` var mı kontrol edin
- Token yoksa login yapın

### 5. API URL Kontrolü
`src/utils/api.js` dosyasında:
```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
```

### Hızlı Test
Backend'in çalışıp çalışmadığını test etmek için:
```
http://localhost:5000/health
```
Bu URL'yi tarayıcıda açın. `{"status":"OK","message":"Server is running"}` görmelisiniz.

## Çözüm Adımları

1. **Backend'i başlatın:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Backend loglarını kontrol edin:**
   - Bağlantı hatası var mı?
   - Port 5000 kullanımda mı?

3. **Frontend'i yeniden başlatın:**
   ```bash
   npm run dev
   ```

4. **Tarayıcı cache'ini temizleyin:**
   - Ctrl + Shift + Delete
   - Veya Ctrl + F5 (Hard Refresh)

5. **Console'u kontrol edin:**
   - F12 > Console sekmesi
   - Hata mesajlarını okuyun

