import { useRef, useState } from 'react'
import { formatBytes } from '../utils/format'

const ACCEPTED_EXTS = ['.ttf', '.otf', '.woff', '.woff2']
const ACCEPTED_MIME = ['font/ttf', 'font/otf', 'font/woff', 'font/woff2', 'application/font-woff']

function isAccepted(file: File): boolean {
  const name = file.name.toLowerCase()
  const extOk = ACCEPTED_EXTS.some((e) => name.endsWith(e))
  const mimeOk = ACCEPTED_MIME.includes(file.type) || file.type === ''
  return extOk && mimeOk
}

interface DropZoneProps {
  file: File | null
  onFileSelect: (file: File) => void
  onError: (message: string) => void
}

export default function DropZone({ file, onFileSelect, onError }: DropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const f = files[0]
    if (!isAccepted(f)) {
      onError(`"${f.name}" は対応していないファイル形式です。TTF・OTF・WOFF・WOFF2 をアップロードしてください。`)
      return
    }
    onFileSelect(f)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    setIsDragging(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false)
    }
  }

  const base =
    'relative flex flex-col items-center justify-center gap-3 rounded-2xl border-2 transition-all duration-200 cursor-pointer select-none'
  const stateClasses = isDragging
    ? 'border-[var(--color-accent)] bg-[var(--color-accent-light)] scale-[1.01]'
    : 'border-dashed border-[var(--color-border)] hover:border-[var(--color-accent)] hover:bg-[var(--color-surface-muted)]'

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="フォントファイルをドロップまたはクリックして選択"
      className={`${base} ${stateClasses} ${file ? 'py-5 px-6' : 'py-12 px-8'}`}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTS.join(',')}
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
        tabIndex={-1}
      />

      {file ? (
        <div className="flex w-full items-center gap-4">
          <div className="flex-1 min-w-0">
            <p
              className="font-medium truncate"
              style={{ color: 'var(--color-text-heading)' }}
            >
              {file.name}
            </p>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              {formatBytes(file.size)}
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 text-sm px-3 py-1 rounded-lg transition-colors cursor-pointer"
            style={{
              color: 'var(--color-accent)',
              background: 'var(--color-accent-light)',
            }}
            onClick={(e) => {
              e.stopPropagation()
              inputRef.current?.click()
            }}
          >
            変更
          </button>
        </div>
      ) : (
        <>
          <div
            className="flex h-14 w-14 items-center justify-center rounded-xl text-2xl"
            style={{ background: 'var(--color-accent-light)', color: 'var(--color-accent)' }}
          >
            ↑
          </div>
          <div className="text-center">
            <p className="font-medium" style={{ color: 'var(--color-text-heading)' }}>
              ここにフォントをドロップ
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
              またはクリックしてファイルを選択
            </p>
            <p className="text-xs mt-2" style={{ color: 'var(--color-text-muted)' }}>
              TTF・OTF・WOFF・WOFF2 対応
            </p>
          </div>
        </>
      )}
    </div>
  )
}
