@echo off
echo ==============================================
echo Menjalankan Server Lokal AC Maintenance Monitor
echo ==============================================
echo.
echo Pastikan koneksi internet aktif.
echo Sedang menyiapkan server (npx http-server)...
echo.
cd public
npx --yes http-server -p 8000 -c-1 -o
pause
