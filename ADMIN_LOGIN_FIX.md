# Admin Giriş Sorunu Çözümü

## Sorun
Admin hesabına giriş yapılamıyor.

## Çözüm

### 1. Admin Hesabını Oluştur/Güncelle

Backend klasöründe şu komutu çalıştırın:

```bash
cd backend
npm run create-admin
```

Bu komut admin hesabını oluşturur veya varsa şifresini sıfırlar.

### 2. Giriş Bilgileri

**Email:** `admin@staj.com`  
**Şifre:** `123456`

### 3. Manuel Kontrol

Eğer script çalışmazsa, MySQL'de manuel kontrol edin:

```sql
SELECT * FROM users WHERE role = 'admin';
```

Admin kullanıcı yoksa, şu SQL ile oluşturabilirsiniz (şifre: 123456'nın hash'i gerekir):

```sql
-- Önce bcrypt hash'i almak için backend script'i çalıştırın
-- Veya mevcut bir kullanıcının şifresini admin'e kopyalayın
```

### 4. Test

1. Login sayfasına gidin
2. Email: `admin@staj.com`
3. Şifre: `123456`
4. Giriş Yap butonuna tıklayın

### 5. Sorun Devam Ederse

- Backend'in çalıştığından emin olun
- Token'ın localStorage'da olduğunu kontrol edin
- Browser console'da hata var mı bakın
- Backend loglarında hata var mı kontrol edin

