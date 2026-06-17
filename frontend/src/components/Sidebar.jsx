import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, RotateCcw, Hash, Type, Calendar, AlertCircle } from 'lucide-react'

const TYPE_ICONS = {
  number: Hash,
  string: Type,
  date: Calendar,
}

export default function Sidebar({ session, suggestions, isUploading, uploadError, onUpload, onSuggestion, onReset }) {
  const onDrop = useCallback(files => {
    if (files[0]) onUpload(files[0])
  }, [onUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    multiple: false,
    disabled: isUploading,
  })

  return (
    <aside style={{
      borderRight: '1px solid var(--border)',
      background: 'var(--surface)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Drop zone / File info */}
        <section>
          <Label>Data Source</Label>
          {!session ? (
            <>
              <div
                {...getRootProps()}
                style={{
                  border: `1.5px dashed ${isDragActive ? 'var(--accent)' : uploadError ? 'var(--danger)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius)',
                  padding: '22px 12px',
                  textAlign: 'center',
                  cursor: isUploading ? 'wait' : 'pointer',
                  background: isDragActive ? 'var(--accent-dim)' : 'transparent',
                  transition: 'all 0.2s',
                }}
              >
                <input {...getInputProps()} />
                <div style={{ fontSize: 26, marginBottom: 8 }}>
                  {isUploading ? '⏳' : <Upload size={24} color={isDragActive ? 'var(--accent)' : 'var(--text-muted)'} style={{ margin: '0 auto' }} />}
                </div>
                <div style={{ color: 'var(--accent)', fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13, marginBottom: 3 }}>
                  {isUploading ? 'Parsing…' : isDragActive ? 'Drop it!' : 'Drop CSV here'}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>or click to browse</div>
              </div>
              {uploadError && (
                <div style={{ marginTop: 8, padding: '8px 10px', background: 'var(--danger-dim)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-sm)', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                  <AlertCircle size={13} color="var(--danger)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 11, color: 'var(--danger)', lineHeight: 1.5 }}>{uploadError}</span>
                </div>
              )}
            </>
          ) : (
            <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 10 }}>
                <FileText size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 1 }} />
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 12, color: 'var(--accent)', wordBreak: 'break-all', lineHeight: 1.4 }}>
                  {session.filename}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[
                  ['Rows', session.rowCount.toLocaleString()],
                  ['Columns', session.colCount],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                    <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                    <span style={{ color: 'var(--text)', fontWeight: 500 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Columns */}
        {session && (
          <section>
            <Label>Columns</Label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {session.columns.map(col => {
                const Icon = TYPE_ICONS[col.type] || Type
                return (
                  <div key={col.name} style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    padding: '5px 8px',
                    background: 'var(--surface2)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                  }}>
                    <Icon size={11} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                    <span style={{ fontSize: 11, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }} title={col.name}>
                      {col.name}
                    </span>
                    <span style={{ fontSize: 9, color: 'var(--text-dim)', flexShrink: 0, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                      {col.type.slice(0, 3)}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Quick prompts */}
        {session && suggestions.length > 0 && (
          <section>
            <Label>Quick Prompts</Label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {suggestions.slice(0, 5).map((s, i) => (
                <button
                  key={i}
                  onClick={() => onSuggestion(s)}
                  style={{
                    background: 'var(--surface2)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    textAlign: 'left',
                    lineHeight: 1.5,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--accent)'
                    e.currentTarget.style.color = 'var(--text)'
                    e.currentTarget.style.background = 'var(--accent-dim)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border)'
                    e.currentTarget.style.color = 'var(--text-muted)'
                    e.currentTarget.style.background = 'var(--surface2)'
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Reset */}
      {session && (
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
          <button
            onClick={onReset}
            style={{
              width: '100%',
              padding: '8px',
              background: 'transparent',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'var(--danger)'
              e.currentTarget.style.color = 'var(--danger)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--border)'
              e.currentTarget.style.color = 'var(--text-muted)'
            }}
          >
            <RotateCcw size={12} />
            Clear &amp; Reset
          </button>
        </div>
      )}
    </aside>
  )
}

function Label({ children }) {
  return (
    <div style={{
      fontFamily: 'var(--font-display)',
      fontSize: 10,
      fontWeight: 700,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: 'var(--text-muted)',
      marginBottom: 8,
    }}>
      {children}
    </div>
  )
}
