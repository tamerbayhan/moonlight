@echo off
chcp 65001 >nul
title SON NOBET - Akdeniz 1565 Studyo
cd /d "%~dp0"
echo.
echo =========================================================
echo    SON NOBET - AKDENIZ 1565  /  ST U D Y O   S U R U M U
echo =========================================================
echo.
echo  Yerel oyun sunucusu aciliyor...
echo  Tarayici adresi: http://localhost:8765/
echo.
echo  Ilk calismada Three.js kutuphanesi indirilebilir.
echo  Pencereyi kapatinca yerel sunucu durur.
echo.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\baslat.ps1"
if errorlevel 1 (
  echo.
  echo BASLATMA HATASI: Yukaridaki mesaji inceleyin.
  pause
)
