interface CustomCharInputProps {
  value: string
  onChange: (value: string) => void
}

export default function CustomCharInput({ value, onChange }: CustomCharInputProps) {
  const uniqueCount = [...new Set([...value])].filter((c) => c.trim() !== '').length

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-heading)' }}>
          カスタム文字
        </h2>
        {uniqueCount > 0 && (
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{
              background: 'var(--color-accent-light)',
              color: 'var(--color-accent)',
            }}
          >
            {uniqueCount.toLocaleString()} 文字
          </span>
        )}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="任意の文字を入力…例: 東京都大阪府①②③"
        rows={3}
        className="w-full resize-none rounded-xl px-4 py-3 text-sm outline-none transition-all"
        style={{
          background: 'var(--color-surface-muted)',
          border: '1.5px solid var(--color-border)',
          color: 'var(--color-text-base)',
          fontFamily: 'var(--font-mono)',
        }}
        onFocus={(e) =>
          (e.currentTarget.style.borderColor = 'var(--color-accent)')
        }
        onBlur={(e) =>
          (e.currentTarget.style.borderColor = 'var(--color-border)')
        }
      />
      <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
        重複文字は自動的に除去されます
      </p>
    </div>
  )
}
