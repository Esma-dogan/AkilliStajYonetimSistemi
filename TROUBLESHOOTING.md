# Sorun Giderme Rehberi

## ✅ Backend Durumu
- ✅ Database bağlantısı: OK
- ✅ Tablolar: Senkronize edildi
- ✅ Server: Port 5000'de çalışıyor
- ✅ JWT Secret: Yüklendi

## 🔍 Eğer Hala "Failed to fetch" Hatası Alıyorsanız:

### 1. Tarayıcı Console'unu Kontrol Edin
- F12 tuşuna basın
- "Console" sekmesine gidin
- Hata mesajını kontrol edin

### 2. Network Tab'ını Kontrol Edin
- F12 → "Network" sekmesi
- Login butonuna basın
- `/api/auth/login` isteğini bulun
- Status code'u kontrol edin:
  - **200**: Başarılı
  - **400/401**: Kullanıcı adı/şifre hatası
  - **CORS Error**: CORS sorunu
  - **Failed**: Bağlantı sorunu

### 3. Frontend'in Çalıştığından Emin Olun
Terminal'de frontend'in çalıştığını kontrol edin:
```bash
# Frontend terminal penceresi açık olmalı ve şunu görmeli:
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

### 4. API URL Kontrolü
Tarayıcı console'unda (F12) şunu deneyin:
```javascript
fetch('http://localhost:5000/api/health')
  .then(r => r.json())
  .then(console.log)
```

Eğer `{status: "OK", message: "Server is running"}` görürseniz, backend çalışıyor.

### 5. CORS Sorunu Varsa
Backend `.env` dosyasında:
```env
FRONTEND_URL=http://localhost:5173
```

### 6. Tarayıcı Cache Temizleme
- Chrome/Edge: Ctrl+Shift+Delete
- Veya: Gizli modda (Incognito) deneyin

## 🎯 Hızlı Test

Tarayıcı console'unda (F12) şunu çalıştırın:
```javascript
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({email: 'admin@staj.com', password: '123456'})
}).then(r => r.json()).then(console.log).catch(console.error)
```

Eğer token dönüyorsa, backend çalışıyor ve sorun frontend kodunda değil.

