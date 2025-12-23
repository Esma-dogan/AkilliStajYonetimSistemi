# MySQL Sorun Giderme Kılavuzu

## 🔍 Yaygın Sorunlar ve Çözümler

### 1. Port 3306 Kullanımda

**Kontrol:**
```bash
netstat -ano | findstr :3306
```

**Çözüm 1: Port'u değiştir (XAMPP'te)**
1. XAMPP Control Panel → MySQL → Config → my.ini
2. `port=3306` satırını `port=3307` olarak değiştir
3. XAMPP'i yeniden başlat

**Çözüm 2: MySQL servisini durdur**
```bash
# Windows Command Prompt (Admin olarak çalıştır)
net stop mysql
# veya
sc stop mysql
```

**Çözüm 3: XAMPP port'unu değiştir**
- XAMPP Control Panel → Config → Service and Port Settings
- MySQL port'unu 3307 yap

### 2. MySQL Data Klasörü Bozuk

**Çözüm:**
1. XAMPP'te MySQL'i durdur
2. `C:\xampp\mysql\data` klasörünü yedekle
3. XAMPP Control Panel → MySQL → Logs → Error Log'a bak
4. Eğer data klasörü bozuksa:
   - `C:\xampp\mysql\backup` klasöründen temiz bir data kopyalayın
   - VEYA XAMPP'i tamamen kaldırıp yeniden yükleyin

### 3. MySQL Servisi Çakışıyor

**Kontrol:**
```bash
# Windows PowerShell (Admin)
Get-Service | Where-Object {$_.Name -like "*mysql*"}
```

**Çözüm:**
```bash
# Servisi durdur
sc stop MySQL
# veya servis adı farklıysa
sc stop MySQL80
sc stop MySQL57
```

### 4. my.ini Dosyası Hatası

**Kontrol:**
- `C:\xampp\mysql\bin\my.ini` dosyasını aç
- Syntax hatalarını kontrol et

**Çözüm:**
- my.ini dosyasını yedekle
- XAMPP'ten default my.ini'yi geri yükle
- VEYA XAMPP'i yeniden yükle

## ✅ Hızlı Çözüm Adımları

### Adım 1: Tüm MySQL Servislerini Durdur
```powershell
# PowerShell (Admin olarak)
Stop-Service -Name MySQL* -Force -ErrorAction SilentlyContinue
```

### Adım 2: Port 3306'yı Kontrol Et
```bash
netstat -ano | findstr :3306
```
Eğer bir PID görürseniz, o process'i sonlandırın:
```bash
taskkill /PID [PID_NUMARASI] /F
```

### Adım 3: XAMPP'i Yeniden Başlat
1. XAMPP Control Panel'i kapat
2. Yönetici olarak yeniden aç
3. MySQL'i başlatmayı dene

### Adım 4: MySQL Loglarını İncele
1. XAMPP Control Panel → MySQL → Logs
2. Error log'u kontrol et
3. Hata mesajına göre çözüm ara

## 🔄 Alternatif Çözümler

### Çözüm A: XAMPP Yerine MySQL Community Server

1. [MySQL Community Server](https://dev.mysql.com/downloads/mysql/) indir
2. Standalone MySQL yükle
3. Backend `.env` dosyasında bağlantı bilgilerini güncelle

### Çözüm B: Docker ile MySQL (Önerilen)

```bash
# Docker Desktop yüklüyse
docker run --name mysql-staj -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=staj_yonetim -p 3306:3306 -d mysql:8.0
```

Backend `.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=staj_yonetim
DB_USER=root
DB_PASSWORD=root
```

### Çözüm C: MariaDB Kullan (XAMPP ile)

MariaDB MySQL'in fork'u ve XAMPP'te daha stabil çalışır. Port'u değiştirip kullanabilirsiniz.

## 📝 Backend .env Ayarları (Port Değişikliği İçin)

Eğer MySQL port'unu 3307 yaptıysanız:

```env
DB_HOST=localhost
DB_PORT=3307
DB_NAME=staj_yonetim
DB_USER=root
DB_PASSWORD=
```

## 🆘 Hiçbir Çözüm İşe Yaramazsa

### SQLite'a Geçiş (Hızlı Test İçin)

Backend'i SQLite ile çalışacak şekilde güncelleyebilirim. SQLite dosya tabanlıdır ve MySQL'e ihtiyaç duymaz.

Avantajlar:
- ✅ Kurulum gerektirmez
- ✅ Hızlı test için ideal
- ✅ Taşınabilir (tek dosya)

Dezavantajlar:
- ❌ Production için önerilmez
- ❌ Çoklu bağlantı sınırlı

## 📞 XAMPP Logları Nerede?

- **Error Log:** `C:\xampp\mysql\data\*.err`
- **XAMPP Log:** XAMPP Control Panel → MySQL → Logs

## 🔧 Windows Event Viewer Kontrol

1. Windows + R → `eventvwr.msc`
2. Windows Logs → Application
3. MySQL ile ilgili hataları ara

