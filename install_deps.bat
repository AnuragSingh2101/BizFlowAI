@echo off
cd C:\Users\hp\OneDrive\Desktop\BizFlow AI
call .venv\Scripts\activate
echo Installing python-multipart...
pip install python-multipart
echo.
echo Installing pypdf...
pip install pypdf
echo.
echo Installing sentence-transformers...
pip install sentence-transformers
echo.
echo Installing chromadb...
pip install chromadb
echo.
echo All dependencies installed.
pause