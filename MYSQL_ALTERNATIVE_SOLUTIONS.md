# MySQL Alternatif Çözümler

MySQL XAMPP'te çalışmıyorsa, aşağıdaki alternatifleri kullanabilirsiniz.

## 🐳 Çözüm 1: Docker ile MySQL (ÖNERİLEN)

### Adımlar:

1. **Docker Desktop'u indirin ve kurun**
   - https://www.docker.com/products/docker-desktop/

2. **MySQL Container'ı başlatın:**
   ```bash
   docker run --name mysql-staj \
     -e MYSQL_ROOT_PASSWORD=root \
     -e MYSQL_DATABASE=staj_yonetim \
     -p 3306:3306 \
     -d mysql:8.0
   ```

3. **Backend .env dosyası:**
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=staj_yonetim
   DB_USER=root
   DB_PASSWORD=root
   ```

4. **Container'ı durdurmak/başlatmak:**
   ```bash
   docker stop mysql-staj
   docker start mysql-staj
   ```

**Avantajlar:**
- ✅ XAMPP'e ihtiyaç yok
- ✅ İzole ortam
- ✅ Kolay temizleme (`docker rm mysql-staj`)
- ✅ Production'a benzer ortam

---

## 💾 Çözüm 2: MySQL Community Server (Standalone)

### Adımlar:

1. **MySQL Community Server İndirin:**
   - https://dev.mysql.com/downloads/mysql/
   - Windows için "Windows (x86, 64-bit), MSI Installer" seçin

2. **Kurulum:**
   - "Developer Default" veya "Server only" seçin
   - Root şifresi belirleyin (örnek: `root`)
   - Port 3306 (varsayılan)

3. **MySQL Service'i Başlatın:**
   - Windows Services (services.msc)
   - "MySQL80" servisini başlat

4. **Backend .env:**
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=staj_yonetim
   DB_USER=root
   DB_PASSWORD=root  # Kurulumda belirlediğiniz şifre
   ```

5. **Veritabanını Oluşturun:**
   ```sql
   CREATE DATABASE staj_yonetim CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

**Avantajlar:**
- ✅ Resmi MySQL
- ✅ Production'a yakın
- ✅ XAMPP'ten bağımsız

---

## 🗄️ Çözüm 3: SQLite (Hızlı Test İçin)

SQLite dosya tabanlıdır, MySQL kurulumu gerektirmez. **Sadece development/test için önerilir.**

### Backend'i SQLite için güncellemek:

1. **Package.json'a sqlite3 ekleyin:**
   ```bash
   cd backend
   npm install sqlite3
   ```

2. **config.js dosyasını güncelleyin:**
   `backend/src/database/config.js` dosyasını SQLite kullanacak şekilde değiştirin.

3. **.env dosyasına ekleyin:**
   ```env
   DB_DIALECT=sqlite
   ```

**Avantajlar:**
- ✅ Kurulum gerektirmez
- ✅ Hızlı test için ideal
- ✅ Tek dosya (backup kolay)

**Dezavantajlar:**
- ❌ Production için önerilmez
- ❌ Concurrent bağlantı sınırlı
- ❌ MySQL'den bazı özellikler farklı

---

## 🌐 Çözüm 4: Online/Cloud MySQL (MongoDB Atlas, PlanetScale, vb.)

### PlanetScale (MySQL uyumlu, ücretsiz tier):

1. https://planetscale.com/ 'a kaydolun
2. Yeni database oluşturun
3. Connection string'i alın
4. Backend .env'de kullanın

### Avantajlar:
- ✅ Kurulum gerektirmez
- ✅ Her yerden erişim
- ✅ Yedekleme otomatik

---

## 🔧 Çözüm 5: XAMPP MySQL Sorununu Çözme

### Adım adım:

1. **XAMPP'i tamamen kapatın** (Control Panel dahil)

2. **Windows Services'te MySQL'i kontrol edin:**
   ```powershell
   # PowerShell (Admin)
   Get-Service | Where-Object {$_.Name -like "*mysql*"}
   ```

3. **Tüm MySQL servislerini durdurun:**
   ```powershell
   Stop-Service -Name MySQL* -Force -ErrorAction SilentlyContinue
   ```

4. **Port 3306'yı kontrol edin:**
   ```bash
   netstat -ano | findstr :3306
   ```
   Eğer kullanılıyorsa, PID'yi not alın ve sonlandırın:
   ```bash
   taskkill /PID [PID] /F
   ```

5. **XAMPP'i Yönetici olarak çalıştırın:**
   - XAMPP Control Panel → Sağ tık → "Run as administrator"

6. **MySQL'i başlatmayı deneyin**

7. **Eğer hala çalışmıyorsa:**
   - XAMPP → MySQL → Config → my.ini dosyasını kontrol edin
   - VEYA MySQL data klasörünü yedekleyip XAMPP'i yeniden yükleyin

---

## ⚡ En Hızlı Çözüm: Docker

MySQL XAMPP'te çalışmıyorsa, **Docker kullanmak en kolay çözümdür:**

```bash
# Tek komut ile MySQL başlat
docker run --name mysql-staj -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=staj_yonetim -p 3306:3306 -d mysql:8.0

# Container'ı başlat (bilgisayar yeniden başladıktan sonra)
docker start mysql-staj

# Durum kontrolü
docker ps

# Logları görüntüle
docker logs mysql-staj
```

Backend `.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_NAME=staj_yonetim
DB_USER=root
DB_PASSWORD=root
```

**Docker Desktop yüklü değilse:** https://www.docker.com/products/docker-desktop/

---

## 🆘 Hangisini Seçmeliyim?

- **Hızlı test için:** SQLite (kurulum yok)
- **Geliştirme için:** Docker (en kolay, izole)
- **Production benzeri:** MySQL Community Server
- **XAMPP'i düzeltmek istiyorum:** `MYSQL_TROUBLESHOOTING.md` dosyasına bakın

