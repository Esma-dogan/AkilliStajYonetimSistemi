# "Failed to fetch" Hatası Çözümü

## Sorun
Frontend backend'e bağlanamıyor - "Failed to fetch" hatası görünüyor.

## Çözüm Adımları

### 1. Backend'in Çalıştığını Kontrol Edin
Terminal'de (backend klasöründe):
```bash
curl http://localhost:5000/health
```

Eğer çalışmıyorsa:
```bash
cd backend
npm run dev
```

### 2. Frontend'i Yeniden Başlatın
Frontend terminal'ini durdurun (Ctrl+C) ve yeniden başlatın:
```bash
npm run dev
```

### 3. Tarayıcı Cache'ini Temizleyin
- Chrome/Edge: Ctrl+Shift+Delete → "Cached images and files" seçin → Clear
- Veya: Ctrl+F5 (Hard Refresh)

### 4. Vite Config Kontrol
`vite.config.js` dosyasında port 5173 olmalı ve proxy eklenmiş olmalı (düzeltildi ✓)

### 5. Backend CORS Ayarları
Backend `.env` dosyasında:
```env
FRONTEND_URL=http://localhost:5173
```

### 6. Alternatif: Doğrudan API Testi
Tarayıcı Console'unda (F12) şunu deneyin:
```javascript
fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'admin@staj.com', password: '123456' })
}).then(r => r.json()).then(console.log)
```

Eğer bu çalışırsa, sorun frontend kodunda değil, tarayıcı cache'inde olabilir.

## Hızlı Çözüm

1. ✅ Backend çalışıyor mu kontrol et
2. ✅ Frontend'i yeniden başlat
3. ✅ Tarayıcıyı hard refresh yap (Ctrl+F5)
4. ✅ Tarayıcı console'unda (F12) hata var mı kontrol et

