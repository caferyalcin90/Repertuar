@echo off
:: UTF-8 Code Page to support Turkish characters perfectly in Command Prompt
chcp 65001 >nul
title Repertuar Pro - Windows Başlatıcı
color 0B

echo =========================================================================
echo                    REPERTUAR PRO - MASAÜSTÜ BAŞLATICI
echo =========================================================================
echo.
echo Bu sihirbaz, Repertuar Pro uygulamasını bilgisayarınızda yerel (çevrimdışı)
echo olarak çalıştırmanızı sağlar.
echo.

:: Node.js Check
node -v >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo [HATA] Bilgisayarınızda Node.js yüklü bulunamadı!
    echo.
    echo Uygulamayı yerel olarak çalıştırmak için Node.js yüklemelisiniz.
    echo.
    echo YÜKLEME ADIMLARI:
    echo 1. Kullandığınız Windows sürümüne göre Node.js indirin:
    echo    - Windows 10 veya 11 kullanıcısıysanız: https://nodejs.org/ (LTS sürümü)
    echo    - Windows 7 veya 8 kullanıcısıysanız: https://nodejs.org/dist/latest-v13.x/ 
    echo      (Buradan .msi uzantılı dosyayı indirip kurun)
    echo 2. Kurulumu tamamladıktan sonra bu dosyayı (baslat.bat) yeniden açın.
    echo.
    echo İndirme sayfası tarayıcınızda açılıyor... Lütfen bekleyin.
    timeout /t 3 >nul
    start https://nodejs.org/
    pause
    exit /b
)

:: node_modules check
if not exist "node_modules\" (
    echo [BİLGİ] İlk çalıştırma algılandı. Gerekli bileşenler internetten indiriliyor...
    echo Lütfen bekleyin, bu işlem bilgisayar hızınıza bağlı olarak 1-2 dakika sürebilir.
    echo.
    call npm install
    if %errorlevel% neq 0 (
        color 0C
        echo.
        echo [HATA] Paket yükleme sırasında bir hata oluştu! İnternet bağlantınızı kontrol edin.
        pause
        exit /b
    )
    echo.
    echo [BAŞARILI] Tüm bileşenler başarıyla kuruldu!
    echo.
)

:: Start the application
echo [OK] Node.js mevcut ve bağımlılıklar kurulmuş.
echo.
echo Repertuar Pro başlatılıyor... Tarayıcınız otomatik olarak açılacaktır.
echo Tarayıcı açılmazsa adres satırına manuel olarak "http://localhost:3000" yazabilirsiniz.
echo.
echo Kapatmak için bu siyah komut ekranını kapatmanız yeterlidir.
echo.

:: Launch default browser
timeout /t 2 >nul
start http://localhost:3000

:: Run Vite dev server on port 3000
npm run dev
pause
