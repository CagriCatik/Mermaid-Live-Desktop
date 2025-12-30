@echo off
echo Starting Services...

echo Starting Backend...
start "Mermaid Backend" cmd /k "cd backend && pip install -r requirements.txt && python main.py"

echo Starting Frontend...
start "Mermaid Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo Services started!
echo Frontend: http://localhost:5173
echo Backend: http://localhost:8000/docs
