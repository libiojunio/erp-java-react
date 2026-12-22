@echo off
chcp 65001 >nul
title Backup Banco Producao - Delta Lubrificantes
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0backup-banco-producao.ps1" %*
echo.
pause
