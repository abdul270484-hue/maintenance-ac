@echo off
title JARVIS WA BOT - AC MAINTENANCE
echo ===================================================
echo   BOT WHATSAPP JARVIS SEDANG BERJALAN...
echo ===================================================
echo Menginstal modul yang dibutuhkan (jika belum ada)...
call npm install
echo Menghubungkan ke Node.js dan Firebase...
cd /d "%~dp0"
node wa_bot.js
pause
