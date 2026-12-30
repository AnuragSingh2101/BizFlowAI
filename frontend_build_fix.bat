@echo off
:: Step 1: Kill any running Node processes
taskkill /f /im node.exe 2>nul

:: Step 2: Wait 3 seconds
timeout /t 3 >nul

:: Step 3: Clear ALL esbuild temp files from Windows temp
del /F /Q %LOCALAPPDATA%\Temp\esbuild-* 2>nul

:: Step 4: Clear any cached temp files
del /F /Q %LOCALAPPDATA%\Temp\*.epspl* 2>nul
del /F /Q %LOCALAPPDATA%\Temp\*.cache 2>nul

:: Step 5: Change to frontend directory
cd %USERPROFILE%\OneDrive\Desktop\BizFlow AI\frontend

:: Step 6: Run the build
echo Building frontend...
npm run build

echo.
echo ================================
echo Build completed.
echo ================================