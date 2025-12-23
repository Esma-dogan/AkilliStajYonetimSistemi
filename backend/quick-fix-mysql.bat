@echo off
echo MySQL Sorun Giderme Script
echo ===========================
echo.

echo 1. MySQL servislerini durduruluyor...
sc stop MySQL* 2>nul
timeout /t 2 /nobreak >nul

echo.
echo 2. Port 3306 kontrol ediliyor...
netstat -ano | findstr :3306
echo.

echo 3. Eger yukarida bir PID goruyorsaniz, o process'i sonlandirin:
echo    taskkill /PID [PID_NUMARASI] /F
echo.

echo 4. XAMPP'i Yonetici olarak baslatin ve MySQL'i deneyin.
echo.

pause

