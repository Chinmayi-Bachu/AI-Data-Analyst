import { useState, useRef, useCallback } from 'react'
import { Send } from 'lucide-react'

export default function InputBar({ disabled, onSend, placeholder }) {
  const [value, setValue] = useState('')
  const textareaRef = useRef(null)

  const resize = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
  }, [])

  const submit = useCallback(() => {
    const text = value.trim()
    if (!text || disabled) return
    onSend(text)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }, [value, disabled, onSend])

  const onKeyDown = useCallback(e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submit()
    }
  }, [submit])

  return (
    <div style={{
      padding: '14px 24px',
      borderTop: '1px solid var(--border)',
      background: 'var(--surface)',
      display: 'flex',
      gap: 10,
      alignItems: 'flex-end',
    }}>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => { setValue(e.target.value); resize() }}
        onKeyDown={onKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        rows={1}
        style={{
          flex: 1,
          background: 'var(--surface2)',
          border: `1.5px solid ${disabled ? 'var(--border)' : 'var(--border2)'}`,
          borderRadius: 'var(--radius)',
          color: disabled ? 'var(--text-dim)' : 'var(--text)',
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          padding: '10px 14px',
          resize: 'none',
          outline: 'none',
          lineHeight: 1.5,
          minHeight: 42,
          maxHeight: 120,
          overflowY: 'auto',
          transition: 'border-color 0.2s',
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        onFocus={e => { if (!disabled) e.target.style.borderColor = 'var(--accent)' }}
        onBlur={e => { e.target.style.borderColor = disabled ? 'var(--border)' : 'var(--border2)' }}
      />
      <button
        onClick={submit}
        disabled={disabled || !value.trim()}
        style={{
          width: 42, height: 42,
          borderRadius: 'var(--radius)',
          background: disabled || !value.trim() ? 'var(--surface2)' : 'var(--accent)',
          border: `1px solid ${disabled || !value.trim() ? 'var(--border)' : 'var(--accent)'}`,
          color: disabled || !value.trim() ? 'var(--text-dim)' : '#0a0a0b',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          transition: 'all 0.15s',
          cursor: disabled || !value.trim() ? 'not-allowed' : 'pointer',
        }}
        onMouseEnter={e => {
          if (!disabled && value.trim()) e.currentTarget.style.background = '#f5ff80'
        }}
        onMouseLeave={e => {
          if (!disabled && value.trim()) e.currentTarget.style.background = 'var(--accent)'
        }}
      >
        <Send size={15} />
      </button>
    </div>
  )
}
