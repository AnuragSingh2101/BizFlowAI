@echo off
cd C:\Users\hp\OneDrive\Desktop\BizFlow AI
call .venv\Scripts\activate
echo Installing langgraph...
python -m pip install langgraph langgraph-checkpoint-sqlite
echo.
echo Installation complete.
pause