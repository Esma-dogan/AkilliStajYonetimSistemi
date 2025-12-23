# Veritabanı ENUM Hatası Çözümü

## Hata: "Data truncated for column 'type' at row 1"

Bu hata, veritabanındaki `documents` tablosundaki `type` kolonunda `internship_logbook` değerinin olmamasından kaynaklanıyor.

## Çözüm 1: MySQL'de Manuel Güncelleme (Önerilen)

MySQL'e bağlanıp şu SQL komutunu çalıştırın:

```sql
ALTER TABLE documents 
MODIFY COLUMN type ENUM('cv', 'report', 'internship_logbook', 'certificate', 'other') 
NOT NULL;
```

## Çözüm 2: Script ile Güncelleme

Backend klasöründe:

```bash
cd backend
npm run fix-enum
```

## Çözüm 3: Sequelize Sync (Tablo Yeniden Oluşturulur - DİKKAT!)

⚠️ **UYARI:** Bu işlem mevcut verileri siler!

`backend/server.js` dosyasında `force: true` ekleyip backend'i bir kez çalıştırın, sonra kaldırın:

```javascript
await sequelize.sync({ force: true }); // Sadece bir kez çalıştırın!
```

## Hızlı Kontrol

MySQL'de şu komutu çalıştırarak mevcut enum değerlerini kontrol edin:

```sql
SHOW COLUMNS FROM documents WHERE Field = 'type';
```

`internship_logbook` görünmelidir.

