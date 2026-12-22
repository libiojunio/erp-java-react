@echo off
chcp 65001 >nul
title Restaurar Backup Local - Delta Lubrificantes
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\..\restaurar-backup-local.ps1" %*
echo.
pause
