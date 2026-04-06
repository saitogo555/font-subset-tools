import { useDeferredValue, useMemo } from 'react'

interface CharPreviewProps {
  chars: string
}

export default function CharPreview({ chars }: CharPreviewProps) {
  const deferredChars = useDeferredValue(chars)
  const uniqueStr = useMemo(() => {
    const seen = new Set<string>()
    const result: string[] = []
    for (const c of deferredChars) {
      if (c.trim() !== '' && !seen.has(c)) {
        seen.add(c)
        result.push(c)
      }
    }
    return result.join('')
  }, [deferredChars])
  const count = [...uniqueStr].length
  const isEmpty = count === 0
  const isPending = deferredChars !== chars

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-heading)' }}>
          選択文字一覧
        </h2>
        {!isEmpty && (
          <span
            className="text-xs px-2.5 py-0.5 rounded-full font-medium"
            style={{
              background: 'var(--color-accent-light)',
              color: 'var(--color-accent)',
              opacity: isPending ? 0.5 : 1,
              transition: 'opacity 0.2s',
            }}
          >
            {count.toLocaleString()} 文字
          </span>
        )}
      </div>

      <div
        className="rounded-xl px-4 py-3 overflow-y-auto h-60 md:h-120"
        style={{
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border)',
          opacity: isPending ? 0.6 : 1,
          transition: 'opacity 0.2s',
        }}
      >
        {isEmpty ? (
          <p
            className="text-sm py-3 text-center"
            style={{ color: 'var(--color-text-muted)' }}
          >
            文字が選択されていません
          </p>
        ) : (
          <p
            className="text-sm break-all leading-relaxed select-all"
            style={{
              fontFamily: 'var(--font-mono)',
              color: 'var(--color-text-base)',
            }}
          >
            {uniqueStr}
          </p>
        )}
      </div>
    </div>
  )
}
