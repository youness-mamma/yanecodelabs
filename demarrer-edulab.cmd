@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (echo Python est requis. Consultez README.md. & pause & exit /b 1)
where node >nul 2>nul
if errorlevel 1 (echo Node.js est requis. Consultez README.md. & pause & exit /b 1)
if not exist "dist\index.html" (echo Executez npm.cmd ci puis npm.cmd run build. & pause & exit /b 1)
echo EduLab : http://127.0.0.1:8000
echo Gardez cette fenetre ouverte. Ctrl+C pour arreter.
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
pause
