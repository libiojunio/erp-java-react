@echo off
chcp 65001 >nul
title Atualizar Producao - Delta Lubrificantes
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0atualizar-producao.ps1" %*
echo.
pause
