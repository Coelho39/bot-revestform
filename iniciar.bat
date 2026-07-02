@echo off
echo ========================================
echo   Bot Rafaela - Revestform
echo   Suporte Comercial
echo ========================================
echo.

echo Verificando dependencias...
call npm install

echo.
echo Iniciando Bot Rafaela...
echo.
call node src/index.js

pause
