export type OutputFormat = 'ttf' | 'woff' | 'woff2'

export type PresetKey =
  | 'hiragana'
  | 'katakana'
  | 'halfwidthKana'
  | 'joyo'
  | 'jis1'
  | 'jis2'
  | 'alphaLower'
  | 'alphaUpper'
  | 'digits'
  | 'asciiSymbols'
  | 'fullwidthAlpha'
  | 'fullwidthSymbols'
  | 'cjkPunctuation'
  | 'boxDrawing'
  | 'greek'
  | 'cyrillic'
  | 'arrows'
  | 'mathSymbols'

export interface CharsetPreset {
  key: PresetKey
  label: string
  count: number
  group: 'japanese' | 'latin' | 'symbols'
}

export interface ConvertResult {
  url: string
  fileName: string
  format: OutputFormat
  originalSize: number
  subsetSize: number
  glyphCount: number
}

export interface AppError {
  code:
    | 'invalid_file'
    | 'parse_error'
    | 'no_chars'
    | 'conversion_error'
    | 'wasm_error'
    | 'unknown'
  message: string
}
