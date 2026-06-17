import os
import io
import json
import uuid
from typing import Optional
from datetime import datetime

from dotenv import load_dotenv
load_dotenv()  # Load variables from .env file into os.environ

from groq import Groq
import pandas as pd
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Groq client ────────────────────────────────────────────────────────────
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
GROQ_MODEL = "llama-3.3-70b-versatile"

app = FastAPI(title="CSV Analyst API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory session store ────────────────────────────────────────────────
sessions: dict = {}

CHART_COLORS = [
    "#e8ff47", "#47ffe8", "#ff6b6b", "#c084fc",
    "#60a5fa", "#fb923c", "#34d399", "#f472b6"
]

SYSTEM_PROMPT = """You are an expert data analyst assistant. The user has uploaded a CSV dataset.

CSV SAMPLE (headers + up to 80 rows):
```
{csv_sample}
```

COLUMNS: {columns}
TOTAL ROWS: {row_count}

Your job:
- Answer questions about the data with accuracy
- Generate Chart.js-compatible visualizations when asked
- Provide statistical analysis, summaries, correlations, trends

RESPONSE FORMAT — choose one:

1. For CHART requests (bar, line, scatter, pie, doughnut, radar), respond with raw JSON only:
{{
  "type": "chart",
  "commentary": "Brief explanation in markdown",
  "chart": {{
    "title": "Chart title",
    "chartType": "bar" | "line" | "scatter" | "pie" | "doughnut" | "radar",
    "data": {{
      "labels": [...],
      "datasets": [{{
        "label": "...",
        "data": [...],
        "backgroundColor": [...],
        "borderColor": [...]
      }}]
    }}
  }}
}}

For scatter charts, data items must be {{x, y}} objects.

2. For ANALYSIS / EXPLANATION requests, respond with raw JSON only:
{{
  "type": "analysis",
  "text": "Your analysis in markdown format with tables, bold key findings, etc."
}}

RULES:
- Output raw JSON ONLY — no markdown fences, no preamble
- Only use data from the CSV sample
- Compute aggregations accurately (counts, averages, sums, percentages)
- Use colors: {colors}
- Keep datasets concise — max 15-20 labels for readability
- For pie/doughnut: one dataset with multiple backgroundColor values
"""


# ── Models ─────────────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    session_id: str
    message: str
    history: list[dict] = []


class ChatResponse(BaseModel):
    type: str
    text: Optional[str] = None
    commentary: Optional[str] = None
    chart: Optional[dict] = None


class UploadResponse(BaseModel):
    session_id: str
    filename: str
    row_count: int
    col_count: int
    columns: list[dict]
    preview: list[dict]


# ── Helpers ────────────────────────────────────────────────────────────────
def infer_col_type(series: pd.Series) -> str:
    if pd.api.types.is_numeric_dtype(series):
        return "number"
    try:
        pd.to_datetime(series.dropna().head(10))
        return "date"
    except Exception:
        return "string"


def build_csv_sample(df: pd.DataFrame, max_chars: int = 4000) -> str:
    buf = io.StringIO()
    df.head(80).to_csv(buf, index=False)
    sample = buf.getvalue()
    if len(sample) > max_chars:
        sample = sample[:max_chars] + "\n...(truncated)"
    return sample


def build_groq_messages(system_prompt: str, history: list[dict], message: str) -> list[dict]:
    """Build messages array for Groq API with system prompt + history + new message."""
    messages = [{"role": "system", "content": system_prompt}]
    for msg in history:
        role = "user" if msg["role"] == "user" else "assistant"
        messages.append({"role": role, "content": msg.get("content", "")})
    messages.append({"role": "user", "content": message})
    return messages


# ── Routes ─────────────────────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.post("/upload", response_model=UploadResponse)
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")

    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Could not parse CSV: {e}")

    if df.empty:
        raise HTTPException(status_code=422, detail="CSV file is empty.")

    session_id = str(uuid.uuid4())
    csv_sample = build_csv_sample(df)

    sessions[session_id] = {
        "df": df,
        "headers": list(df.columns),
        "csv_sample": csv_sample,
        "filename": file.filename,
        "row_count": len(df),
    }

    columns = [{"name": col, "type": infer_col_type(df[col])} for col in df.columns]
    preview = df.head(5).fillna("").to_dict(orient="records")

    return UploadResponse(
        session_id=session_id,
        filename=file.filename,
        row_count=len(df),
        col_count=len(df.columns),
        columns=columns,
        preview=preview,
    )


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    session = sessions.get(req.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found. Please re-upload your CSV.")

    system_prompt = SYSTEM_PROMPT.format(
        csv_sample=session["csv_sample"],
        columns=", ".join(session["headers"]),
        row_count=session["row_count"],
        colors=", ".join(CHART_COLORS),
    )

    messages = build_groq_messages(system_prompt, req.history, req.message)

    try:
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=messages,
            temperature=0.3,
            max_tokens=2048,
        )
        raw = response.choices[0].message.content.strip()

    except Exception as e:
        err = str(e)
        if "invalid_api_key" in err.lower() or "authentication" in err.lower():
            raise HTTPException(status_code=401, detail="Invalid Groq API key. Set GROQ_API_KEY in your .env file.")
        if "rate_limit" in err.lower() or "429" in err:
            raise HTTPException(status_code=429, detail="Rate limit hit. Please wait a moment and try again.")
        raise HTTPException(status_code=500, detail=f"Groq API error: {err}")

    # Strip markdown fences if model wraps JSON in them
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
        raw = raw.strip()

    try:
        parsed = json.loads(raw)
        return ChatResponse(**parsed)
    except Exception:
        return ChatResponse(type="analysis", text=raw)


@app.delete("/session/{session_id}")
def delete_session(session_id: str):
    sessions.pop(session_id, None)
    return {"deleted": True}