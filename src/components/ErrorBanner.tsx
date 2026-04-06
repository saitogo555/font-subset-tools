import { useEffect, useRef } from 'react'
import type { AppError } from '../types'

const ERROR_MESSAGES: Record<AppError['code'], string> = {
  invalid_file: 'ファイル形式エラー',
  parse_error: 'フォントの解析エラー',
  no_chars: '文字未選択',
  conversion_error: '変換エラー',
  wasm_error: 'WASM ライブラリエラー',
  unknown: 'エラー',
}

interface ErrorBannerProps {
  error: AppError | null
  onClose: () => void
}

export default function ErrorBanner({ error, onClose }: ErrorBannerProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (error) {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(onClose, 8000)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [error, onClose])

  if (!error) return null

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-xl z-50 pointer-events-auto"
    >
      <div
        className="flex items-start gap-3 rounded-xl px-4 py-3 shadow-lg"
        style={{
          background: '#fef2f2',
          border: '1px solid #fca5a5',
          color: '#991b1b',
        }}
      >
        <span className="text-lg shrink-0 mt-0.5" aria-hidden>
          ⚠
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm">{ERROR_MESSAGES[error.code]}</p>
          <p className="text-sm mt-0.5 opacity-90">{error.message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="エラーを閉じる"
          className="shrink-0 mt-0.5 text-lg leading-none opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
        >
          ✕
        </button>
      </div>
    </div>
  )
}
