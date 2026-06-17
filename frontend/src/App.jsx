import { useState, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import ChatArea from './components/ChatArea'
import InputBar from './components/InputBar'
import axios from 'axios'

const API = '/api'

export default function App() {
  const [session, setSession] = useState(null)       // { id, filename, rowCount, colCount, columns, preview }
  const [messages, setMessages] = useState([])       // { id, role, type, text, commentary, chart }
  const [isUploading, setIsUploading] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [uploadError, setUploadError] = useState(null)

  // ── Upload ────────────────────────────────────────────────────────────
  const handleUpload = useCallback(async (file) => {
    setIsUploading(true)
    setUploadError(null)
    const form = new FormData()
    form.append('file', file)

    try {
      const { data } = await axios.post(`${API}/upload`, form)
      setSession({
        id: data.session_id,
        filename: data.filename,
        rowCount: data.row_count,
        colCount: data.col_count,
        columns: data.columns,
        preview: data.preview,
      })
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        type: 'analysis',
        text: `**File loaded!** I can see **${data.row_count.toLocaleString()} rows** and **${data.col_count} columns**: ${data.columns.map(c => `\`${c.name}\``).join(', ')}.\n\nAsk me to generate charts, compute statistics, find correlations, or anything else about your data.`,
      }])
    } catch (err) {
      setUploadError(err.response?.data?.detail || 'Upload failed. Is the backend running?')
    } finally {
      setIsUploading(false)
    }
  }, [])

  // ── Chat ──────────────────────────────────────────────────────────────
  const handleSend = useCallback(async (text) => {
    if (!session || !text.trim() || isThinking) return

    const userMsg = { id: Date.now() + '-u', role: 'user', type: 'analysis', text }
    setMessages(prev => [...prev, userMsg])
    setIsThinking(true)

    // Build history for API (exclude welcome message)
    const history = messages
      .filter(m => m.id !== 'welcome')
      .map(m => ({
        role: m.role,
        content: m.role === 'user' ? m.text : (m.commentary || m.text || ''),
      }))

    try {
      const { data } = await axios.post(`${API}/chat`, {
        session_id: session.id,
        message: text,
        history,
      })
      setMessages(prev => [...prev, { id: Date.now() + '-a', role: 'assistant', ...data }])
    } catch (err) {
      const errText = err.response?.data?.detail || 'Something went wrong. Please try again.'
      setMessages(prev => [...prev, {
        id: Date.now() + '-err',
        role: 'assistant',
        type: 'analysis',
        text: `**Error:** ${errText}`,
      }])
    } finally {
      setIsThinking(false)
    }
  }, [session, messages, isThinking])

  // ── Reset ─────────────────────────────────────────────────────────────
  const handleReset = useCallback(async () => {
    if (session) {
      axios.delete(`${API}/session/${session.id}`).catch(() => {})
    }
    setSession(null)
    setMessages([])
    setUploadError(null)
  }, [session])

  const numCols = session?.columns.filter(c => c.type === 'number').map(c => c.name) || []
  const strCols = session?.columns.filter(c => c.type === 'string').map(c => c.name) || []

  const suggestions = session ? [
    'Give me a statistical summary of the dataset',
    numCols.length >= 2
      ? `Plot a scatter chart of ${numCols[0]} vs ${numCols[1]}`
      : 'Show a bar chart of the most common values',
    strCols.length
      ? `Show a bar chart grouped by ${strCols[0]}`
      : `Plot a line chart of ${numCols[0] || 'values'}`,
    'What trends or patterns do you see?',
    'Which columns are most correlated?',
  ] : []

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gridTemplateRows: '56px 1fr', height: '100vh' }}>
      {/* Header */}
      <header style={{
        gridColumn: '1 / -1',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '0 24px',
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        position: 'relative',
      }}>
        <div style={{ position: 'absolute', bottom: -1, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, var(--accent) 0%, var(--accent2) 50%, transparent 100%)' }} />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: -0.5 }}>
          CSV<span style={{ color: 'var(--accent)' }}>·</span>AI
        </span>
        <span style={{ fontSize: 10, background: 'var(--border)', color: 'var(--text-muted)', padding: '2px 8px', borderRadius: 4, letterSpacing: '0.05em' }}>
          Data Explorer
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: session ? 'var(--accent)' : 'var(--text-dim)',
            boxShadow: session ? '0 0 8px var(--accent)' : 'none',
            transition: 'all 0.3s',
          }} />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {session ? `${session.rowCount.toLocaleString()} rows · ${session.colCount} cols` : 'No file loaded'}
          </span>
        </div>
      </header>

      {/* Sidebar */}
      <Sidebar
        session={session}
        suggestions={suggestions}
        isUploading={isUploading}
        uploadError={uploadError}
        onUpload={handleUpload}
        onSuggestion={handleSend}
        onReset={handleReset}
      />

      {/* Chat */}
      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--bg)' }}>
        <ChatArea messages={messages} isThinking={isThinking} />
        <InputBar
          disabled={!session || isThinking}
          onSend={handleSend}
          placeholder={session ? 'Ask about your data… e.g. "Plot sales by region as a bar chart"' : 'Upload a CSV file to begin'}
        />
        {!session && (
          <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', padding: '6px 0 10px' }}>
            ← Upload a CSV file to begin
          </div>
        )}
      </div>
    </div>
  )
}
