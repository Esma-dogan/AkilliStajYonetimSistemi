# Veritabanı Tablolarını Görüntüleme

## 📊 Tabloları phpMyAdmin'de Görüntüleme

### 1. phpMyAdmin'i Açın
Tarayıcınızda şu adrese gidin:
```
http://localhost/phpmyadmin
```

### 2. Veritabanını Seçin
- Sol tarafta `staj_yonetim` veritabanına tıklayın
- Açıldığında tüm tabloları göreceksiniz

### 3. Oluşturulması Gereken Tablolar

Aşağıdaki 5 tablo olmalı:

1. **`users`** - Kullanıcılar (Admin, Öğrenci, Firma, Danışman)
2. **`applications`** - Staj başvuruları
3. **`documents`** - Yüklenen dosyalar (CV, rapor)
4. **`notifications`** - Bildirimler
5. **`student_advisors`** - Öğrenci-Danışman ilişkileri

### 4. Tablo İçeriklerini Kontrol Etme

Her tabloya tıklayıp "Browse" (Gözat) seçeneğine tıklayarak içeriklerini görebilirsiniz.

#### Örnek: Users Tablosunu Kontrol Etme
- `staj_yonetim` → `users` tablosuna tıklayın
- "Browse" sekmesine tıklayın
- Şu kullanıcıları görmelisiniz:
  - Sistem Yöneticisi (admin@staj.com)
  - Ahmet Yılmaz (ogrenci@staj.com)
  - TechCorp A.Ş. (firma@staj.com)
  - Dr. Ayşe Demir (danisman@staj.com)

## 🔍 Tabloları Terminal'den Kontrol Etme

MySQL komut satırından da kontrol edebilirsiniz:

```bash
mysql -u root -p
```

```sql
USE staj_yonetim;
SHOW TABLES;
```

Sonra her tabloyu görmek için:
```sql
SELECT * FROM users;
SELECT * FROM applications;
SELECT * FROM notifications;
```

## ✅ Tablo Yapılarını Görme

phpMyAdmin'de:
1. Tabloya tıklayın
2. "Structure" (Yapı) sekmesine tıklayın
3. Sütunları, veri tiplerini ve ilişkileri görebilirsiniz

## 🎯 Hızlı Kontrol

Eğer tablolar görünmüyorsa:
1. Backend loglarını kontrol edin (terminal penceresi)
2. `✅ Database synced successfully.` mesajını görmüş olmalısınız
3. Seed komutu çalıştırıldıysa veriler de yüklenmiş olmalı

