#!/bin/bash
set -e

echo "🚀 Starting CSV·AI..."

# ── Backend ──────────────────────────────────────────────────────────────
echo "▶  Starting FastAPI backend on :8000"
cd backend

if [ ! -f .env ]; then
  echo "⚠  No .env found — copying from .env.example"
  cp .env.example .env
  echo "   Edit backend/.env and add your GROQ_API_KEY, then re-run."
fi

if [ ! -d venv ]; then
  echo "   Creating Python venv..."
  python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt -q

export $(grep -v '^#' .env | xargs) 2>/dev/null || true

uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
cd ..

# ── Frontend ─────────────────────────────────────────────────────────────
echo "▶  Starting React frontend on :5173"
cd frontend

if [ ! -d node_modules ]; then
  echo "   Installing npm packages..."
  npm install
fi

npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅  App running at http://localhost:5173"
echo "   API docs at   http://localhost:8000/docs"
echo ""
echo "   Press Ctrl+C to stop both servers."

# Cleanup on exit
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT
wait
