@echo off
cd /d C:\Users\hp\OneDrive\Desktop\BizFlow AI\frontend
echo Checking frontend source files...
dir /b src\App.tsx 2>nul
dir /b src* 2>nul
echo.
echo Checking package.json scripts...
cat package.json | findstr "build\|dev\|preview"