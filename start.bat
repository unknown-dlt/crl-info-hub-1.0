@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo CR Info Hub — запуск...
echo.

if not exist "node_modules\" (
  echo Установка зависимостей ^(npm install^)...
  call npm install
  if errorlevel 1 (
    echo Ошибка установки. Проверьте, что Node.js установлен и доступен в PATH.
    pause
    exit /b 1
  )
  echo.
)

echo Сервер разработки: http://localhost:5173
echo Остановка: Ctrl+C
echo.
call npm run dev

pause
