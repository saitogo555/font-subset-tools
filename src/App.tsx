import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { AppError, ConvertResult, OutputFormat, PresetKey } from './types'
import { PRESETS, getCharsForPresets, mergeChars } from './utils/charsets'
import { processFont, preloadWawoff2 } from './utils/fontProcessor'
import DropZone from './components/DropZone'
import SubsetSelector from './components/SubsetSelector'
import CustomCharInput from './components/CustomCharInput'
import CharPreview from './components/CharPreview'
import OutputSettings from './components/OutputSettings'
import ErrorBanner from './components/ErrorBanner'

function App() {
  const [file, setFile] = useState<File | null>(null)
  const [selectedPresets, setSelectedPresets] = useState<Set<PresetKey>>(new Set())
  const [customChars, setCustomChars] = useState('')
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('woff2')
  const [isProcessing, setIsProcessing] = useState(false)
  const [isDownloaded, setIsDownloaded] = useState(false)
  const [result, setResult] = useState<ConvertResult | null>(null)
  const [error, setError] = useState<AppError | null>(null)
  const resultUrlRef = useRef<string | null>(null)

  useEffect(() => {
    preloadWawoff2()
  }, [])

  const allChars = useMemo(() => {
    const presetsChars = getCharsForPresets(selectedPresets)
    return mergeChars(presetsChars, customChars)
  }, [selectedPresets, customChars])

  const canConvert = file !== null && allChars.replace(/\s/g, '').length > 0

  const clearResult = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current)
      resultUrlRef.current = null
    }
    setResult(null)
    setIsDownloaded(false)
  }, [])

  const downloadResult = useCallback((converted: ConvertResult) => {
    const link = document.createElement('a')
    link.href = converted.url
    link.download = converted.fileName
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }, [])

  const handleFileSelect = useCallback((f: File) => {
    setFile(f)
    clearResult()
    setError(null)
  }, [clearResult])

  const handleDropZoneError = useCallback((message: string) => {
    setError({ code: 'invalid_file', message })
  }, [])

  const handlePresetToggle = useCallback((key: PresetKey) => {
    setSelectedPresets((prev) => {
      const next = new Set(prev)
      if (next.has(key)) {
        next.delete(key)
      } else {
        next.add(key)
      }
      return next
    })
  }, [])

  const handleSelectAll = useCallback(() => {
    setSelectedPresets(new Set(PRESETS.map((p) => p.key)))
  }, [])

  const handleClearAll = useCallback(() => {
    setSelectedPresets(new Set())
  }, [])

  const handleConvert = useCallback(async () => {
    if (!file) return
    setIsProcessing(true)
    setError(null)
    clearResult()

    try {
      const converted = await processFont(file, allChars, outputFormat)
      resultUrlRef.current = converted.url
      setResult(converted)
      downloadResult(converted)
      setIsDownloaded(true)
      setTimeout(() => setIsDownloaded(false), 3000)
    } catch (err) {
      const e = err as Error & { code?: string }
      const code = (e.code as AppError['code']) ?? 'unknown'
      setError({ code, message: e.message })
    } finally {
      setIsProcessing(false)
    }
  }, [file, allChars, outputFormat, clearResult, downloadResult])

  useEffect(() => {
    return () => {
      if (resultUrlRef.current) {
        URL.revokeObjectURL(resultUrlRef.current)
        resultUrlRef.current = null
      }
    }
  }, [])

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-surface)' }}>
      <header
        className="sticky top-0 z-10 backdrop-blur-sm border-b"
        style={{
          borderColor: 'var(--color-border)',
          background: 'color-mix(in srgb, var(--color-surface) 90%, transparent)',
        }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div>
            <h1
              className="text-base font-semibold leading-tight"
              style={{ color: 'var(--color-text-heading)' }}
            >
              Font Subset Tools
            </h1>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              ブラウザで完結するフォントサブセット変換
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <section className="space-y-3">
          <StepLabel number={1} title="フォントをアップロード" />
          <DropZone file={file} onFileSelect={handleFileSelect} onError={handleDropZoneError} />
        </section>

        <section className="space-y-3">
          <StepLabel number={2} title="サブセット対象を選択" />
          <div
            className="rounded-2xl p-5"
            style={{
              background: 'var(--color-surface-muted)',
              border: '1.5px solid var(--color-border)',
            }}
          >
            <div className="flex flex-col gap-6 md:flex-row md:items-start">
              <div className="space-y-6 min-w-0 flex-1">
                <SubsetSelector
                  selected={selectedPresets}
                  onToggle={handlePresetToggle}
                  onSelectAll={handleSelectAll}
                  onClearAll={handleClearAll}
                />
                <CustomCharInput value={customChars} onChange={setCustomChars} />
              </div>
              <div
                className="md:w-72 md:shrink-0 md:pl-6 md:border-l md:sticky md:top-20"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <CharPreview chars={allChars} />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <StepLabel number={3} title="変換・ダウンロード" />
          <div
            className="rounded-2xl p-5"
            style={{
              background: 'var(--color-surface-muted)',
              border: '1.5px solid var(--color-border)',
            }}
          >
            <OutputSettings
              format={outputFormat}
              onFormatChange={setOutputFormat}
              canConvert={canConvert}
              isProcessing={isProcessing}
              isDownloaded={isDownloaded}
              onConvert={handleConvert}
              result={result}
            />
          </div>
        </section>

      </main>

      <ErrorBanner error={error} onClose={() => setError(null)} />
    </div>
  )
}

interface StepLabelProps {
  number: number
  title: string
}

function StepLabel({ number, title }: StepLabelProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
        style={{ background: 'var(--color-accent)', color: '#fff' }}
      >
        {number}
      </span>
      <h2
        className="text-base font-semibold"
        style={{ color: 'var(--color-text-heading)' }}
      >
        {title}
      </h2>
    </div>
  )
}

export default App
