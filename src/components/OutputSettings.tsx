import type { ConvertResult, OutputFormat } from '../types'
import { formatBytes } from '../utils/format'

interface FormatOption {
  value: OutputFormat
  label: string
  description: string
}

const FORMAT_OPTIONS: FormatOption[] = [
  { value: 'ttf', label: 'TTF', description: 'TrueType Font' },
  { value: 'woff', label: 'WOFF', description: 'Web Open Font Format' },
  { value: 'woff2', label: 'WOFF2', description: '圧縮率最高・Web推奨' },
]

interface OutputSettingsProps {
  format: OutputFormat
  onFormatChange: (format: OutputFormat) => void
  canConvert: boolean
  isProcessing: boolean
  isDownloaded: boolean
  onConvert: () => void
  result?: ConvertResult | null
}

export default function OutputSettings({
  format,
  onFormatChange,
  canConvert,
  isProcessing,
  isDownloaded,
  onConvert,
  result,
}: OutputSettingsProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-heading)' }}>
        出力フォーマット
      </h2>

      <div className="flex gap-3 flex-wrap">
        {FORMAT_OPTIONS.map((opt) => {
          const isSelected = format === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFormatChange(opt.value)}
              className="flex-1 min-w-24 text-left px-4 py-3 rounded-xl border transition-all duration-150"
              style={
                isSelected
                  ? {
                      background: 'var(--color-accent-light)',
                      borderColor: 'var(--color-accent)',
                      color: 'var(--color-text-heading)',
                      cursor: 'pointer',
                    }
                  : {
                      background: 'transparent',
                      borderColor: 'var(--color-border)',
                      color: 'var(--color-text-base)',
                      cursor: 'pointer',
                    }
              }
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0"
                  style={{
                    borderColor: isSelected ? 'var(--color-accent)' : 'var(--color-border)',
                  }}
                >
                  {isSelected && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: 'var(--color-accent)' }}
                    />
                  )}
                </span>
                <span className="font-semibold text-sm">{opt.label}</span>
              </div>
              <p className="text-xs mt-1 ms-5" style={{ color: 'var(--color-text-muted)' }}>
                {opt.description}
              </p>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onConvert}
        disabled={!canConvert || isProcessing || isDownloaded}
        className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2"
        style={
          isDownloaded
            ? {
                background: '#16a34a',
                color: '#fff',
                cursor: 'default',
              }
            : canConvert && !isProcessing
              ? {
                  background: 'var(--color-accent)',
                  color: '#fff',
                  cursor: 'pointer',
                }
              : {
                  background: 'var(--color-border)',
                  color: 'var(--color-text-muted)',
                  cursor: 'not-allowed',
                }
        }
      >
        {isDownloaded ? (
          '✓ ダウンロード完了'
        ) : isProcessing ? (
          <>
            <svg
              className="animate-spin h-4 w-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            変換中…
          </>
        ) : (
          '変換してダウンロード'
        )}
      </button>

      {result && (() => {
        const pctNum = result.originalSize > 0
          ? (1 - result.subsetSize / result.originalSize) * 100
          : 0
        const reduced = pctNum >= 0
        const pctLabel = reduced
          ? `−${pctNum.toFixed(1)}%`
          : `+${Math.abs(pctNum).toFixed(1)}%`
        return (
          <div className="flex items-center justify-center gap-2 pt-1 flex-wrap tabular-nums text-sm font-semibold" style={{ color: 'var(--color-text-heading)' }}>
            <span>{formatBytes(result.originalSize)} → {formatBytes(result.subsetSize)}</span>
            <span
              className="px-2.5 py-0.5 rounded-full text-sm font-semibold"
              style={{
                background: reduced ? 'rgb(220 252 231)' : 'rgb(254 226 226)',
                color: reduced ? 'rgb(22 101 52)' : 'rgb(153 27 27)',
              }}
            >
              {pctLabel}
            </span>
          </div>
        )
      })()}
    </div>
  )
}
