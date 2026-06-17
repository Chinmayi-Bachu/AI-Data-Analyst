import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import ChartMessage from './ChartMessage'

const TYPING_DOTS_STYLE = `
@keyframes bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-5px); opacity: 1; }
}
`

export default function ChatArea({ messages, isThinking }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <style>{TYPING_DOTS_STYLE}</style>

      {messages.length === 0 && !isThinking && (
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          textAlign: 'center',
          gap: 12,
          minHeight: '60vh',
        }}>
          <div style={{ fontSize: 52, opacity: 0.2 }}>⬡</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, color: 'var(--text)', opacity: 0.35 }}>
            No data loaded
          </div>
          <div style={{ fontSize: 12, lineHeight: 1.7, maxWidth: 280, opacity: 0.6 }}>
            Upload a CSV file from the sidebar, then ask me to generate charts,
            statistics, correlations, or any analysis.
          </div>
        </div>
      )}

      {messages.map(msg => (
        <Message key={msg.id} msg={msg} />
      ))}

      {isThinking && <TypingIndicator />}

      <div ref={bottomRef} />
    </div>
  )
}

function Message({ msg }) {
  const isUser = msg.role === 'user'
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 5,
      animation: 'fadeUp 0.22s ease',
    }}>
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }`}</style>

      {/* Meta */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 10,
          textTransform: 'uppercase',
          color: isUser ? 'var(--accent)' : 'var(--accent2)',
          letterSpacing: '0.06em',
        }}>
          {isUser ? 'You' : 'AI Analyst'}
        </span>
        <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>{time}</span>
      </div>

      {/* Bubble */}
      <div style={{
        padding: '12px 16px',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
        background: isUser ? '#1e1e28' : '#141419',
        alignSelf: isUser ? 'flex-end' : 'stretch',
        maxWidth: isUser ? '70%' : '100%',
        lineHeight: 1.7,
      }}>
        {msg.type === 'chart' ? (
          <>
            {msg.commentary && (
              <div className="md-content">
                <ReactMarkdown>{msg.commentary}</ReactMarkdown>
              </div>
            )}
            <ChartMessage chart={msg.chart} />
          </>
        ) : (
          <div className="md-content">
            <ReactMarkdown>{msg.text || ''}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 10, textTransform: 'uppercase', color: 'var(--accent2)', letterSpacing: '0.06em' }}>
        AI Analyst
      </span>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 5,
        padding: '12px 16px',
        background: '#141419',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        width: 'fit-content',
      }}>
        {[0, 0.18, 0.36].map((delay, i) => (
          <div key={i} style={{
            width: 6, height: 6,
            borderRadius: '50%',
            background: 'var(--accent2)',
            animation: `bounce 1.1s ${delay}s infinite`,
          }} />
        ))}
      </div>
    </div>
  )
}
