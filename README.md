# CSV·AI — Data Explorer

A full-stack AI-powered CSV analysis tool with a **FastAPI** backend and **React + Vite** frontend.

Upload any CSV file and chat with an AI assistant to generate interactive charts, statistical summaries, correlations, and rich data analysis.

---

## Project Structure

```
csv-analyst/
├── backend/
│   ├── main.py              # FastAPI app
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   └── components/
│   │       ├── Sidebar.jsx      # File upload, column list, prompts
│   │       ├── ChatArea.jsx     # Message list + markdown rendering
│   │       ├── InputBar.jsx     # Auto-resize input
│   │       └── ChartMessage.jsx # Chart.js chart renderer
│   ├── index.html
│   ├── package.json
│   └── vite.config.js           # Proxies /api → localhost:8000
├── start.sh                     # One-shot startup script
└── README.md
```

---

## Quick Start

### 1. Clone / enter the project
```bash
cd csv-analyst
```

### 2. Backend setup
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set your API key
cp .env.example .env
# Edit .env and add your GROQ_API_KEY

# Start the server
uvicorn main:app --reload --port 8000
```

### 3. Frontend setup (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```

### 4. Open in browser
```
http://localhost:5173
```

---

## One-Command Start (after initial setup)
```bash
chmod +x start.sh
./start.sh
```

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `POST` | `/upload` | Upload CSV → returns session_id + metadata |
| `POST` | `/chat` | Send message → returns chart or analysis |
| `DELETE` | `/session/{id}` | Clear session data |

### Upload Response
```json
{
  "session_id": "uuid",
  "filename": "sales.csv",
  "row_count": 1200,
  "col_count": 8,
  "columns": [{ "name": "Revenue", "type": "number" }, ...],
  "preview": [{ ... }, ...]
}
```

### Chat Response — Analysis
```json
{
  "type": "analysis",
  "text": "**Summary:** The dataset contains..."
}
```

### Chat Response — Chart
```json
{
  "type": "chart",
  "commentary": "Here's the revenue breakdown by region:",
  "chart": {
    "title": "Revenue by Region",
    "chartType": "bar",
    "data": {
      "labels": ["North", "South", "East", "West"],
      "datasets": [{ "label": "Revenue", "data": [120, 98, 145, 87] }]
    }
  }
}
```

---

## Supported Chart Types
- **bar** — Bar chart
- **line** — Line chart
- **scatter** — Scatter plot (data as `{x, y}`)
- **pie** — Pie chart
- **doughnut** — Doughnut chart
- **radar** — Radar/spider chart

---

## Environment Variables

```env
GROQ_API_KEY=gsk_...
```

Get a free API key at [console.groq.com](https://console.groq.com) — no credit card required.

---

## Tech Stack
| Layer | Tech |
|-------|------|
| Backend | FastAPI, Uvicorn, Pandas, Groq SDK |
| Frontend | React 18, Vite, Chart.js, react-chartjs-2 |
| AI | Llama 3.3 70B via Groq API |
| Styling | CSS variables, JetBrains Mono + Syne fonts |