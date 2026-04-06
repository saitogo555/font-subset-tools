/**
 * Font subsetting processor.
 * Input:  TTF / OTF (ArrayBuffer) | WOFF (parse directly by opentype.js) | WOFF2 (decompress first)
 * Output: TTF / WOFF / WOFF2
 */
import opentype from 'opentype.js'
import type { OutputFormat, ConvertResult } from '../types'
import { ttfToWoff } from './woff'

type Woff2ConvertFn = (buffer: Uint8Array) => Promise<Uint8Array>

let compressModulePromise: Promise<Woff2ConvertFn> | null = null
let decompressModulePromise: Promise<Woff2ConvertFn> | null = null

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return String(error)
}

function isWoff2LoadError(error: unknown): boolean {
  const message = getErrorMessage(error).toLowerCase()

  return [
    'failed to fetch dynamically imported module',
    'importing a module script failed',
    'loading chunk',
    'compress is not a function',
    'decompress is not a function',
  ].some((pattern) => message.includes(pattern))
}

async function importCompressModule(): Promise<Woff2ConvertFn> {
  const imported = await import('wawoff2/compress.js')
  return (imported.default ?? imported) as Woff2ConvertFn
}

async function importDecompressModule(): Promise<Woff2ConvertFn> {
  const imported = await import('wawoff2/decompress.js')
  return (imported.default ?? imported) as Woff2ConvertFn
}

function loadCompressModule(): Promise<Woff2ConvertFn> {
  if (!compressModulePromise) {
    compressModulePromise = importCompressModule().catch((error) => {
      compressModulePromise = null
      throw error
    })
  }

  return compressModulePromise
}

function loadDecompressModule(): Promise<Woff2ConvertFn> {
  if (!decompressModulePromise) {
    decompressModulePromise = importDecompressModule().catch((error) => {
      decompressModulePromise = null
      throw error
    })
  }

  return decompressModulePromise
}

async function compressWithWoff2(buf: Uint8Array): Promise<Uint8Array> {
  const compress = await loadCompressModule()
  return compress(buf)
}

async function decompressWithWoff2(buf: Uint8Array): Promise<Uint8Array> {
  const decompress = await loadDecompressModule()
  return decompress(buf)
}

// Preload WASM in the background (called at app start)
export function preloadWawoff2(): void {
  loadCompressModule().catch(() => {
    /* silent — handled at convert time */
  })
  loadDecompressModule().catch(() => {
    /* silent — handled at convert time */
  })
}

// ─────────────────────────────────────────────────────────────────
// Step 1: Load font file into an ArrayBuffer that opentype.js can parse
// ─────────────────────────────────────────────────────────────────
async function readToOpentypeBuffer(file: File): Promise<ArrayBuffer> {
  const buffer = await file.arrayBuffer()
  const ext = file.name.split('.').pop()?.toLowerCase() ?? ''

  if (ext === 'woff2') {
    // Decompress WOFF2 → TTF
    try {
      const ttfBytes = await decompressWithWoff2(new Uint8Array(buffer))
      return ttfBytes.buffer.slice(
        ttfBytes.byteOffset,
        ttfBytes.byteOffset + ttfBytes.byteLength,
      ) as ArrayBuffer
    } catch (error) {
      const detail = getErrorMessage(error)

      if (isWoff2LoadError(error)) {
        throw new Error(
          `WOFF2ライブラリの読み込みに失敗しました。TTF・OTF・WOFFをご使用ください。 (${detail})`,
        )
      }

      throw new Error(
        `WOFF2ファイルのデコードに失敗しました。ファイルが正しいか確認してください。 (${detail})`,
      )
    }
  }

  return buffer // WOFF/TTF/OTF — opentype.js handles these natively
}

// ─────────────────────────────────────────────────────────────────
// Step 2: Build a subset opentype.Font from requested characters
// ─────────────────────────────────────────────────────────────────
function buildSubsetFont(font: opentype.Font, chars: string): opentype.Font {
  // Collect unique code points
  const codePoints = [...new Set([...chars])]
    .map((c) => c.codePointAt(0))
    .filter((cp): cp is number => cp !== undefined)

  // Always include .notdef (index 0)
  const notdef = font.glyphs.get(0)
  const glyphSet = new Map<number, opentype.Glyph>([[0, notdef]])

  for (const cp of codePoints) {
    const glyphIndex = font.encoding.charToGlyphIndex(String.fromCodePoint(cp))
    if (glyphIndex === 0) continue // character not in font → skip
    const glyph = font.glyphs.get(glyphIndex)
    if (glyph) {
      glyphSet.set(glyphIndex, glyph)
    }
  }

  // Assign new sequential indices
  const glyphs = Array.from(glyphSet.values()).map((g, i) => {
    g.index = i
    return g
  })

  const getFamilyName = (names: opentype.LocalizedName | undefined): string => {
    if (!names) return 'Font'
    return (
      (names as Record<string, string>)['en'] ??
      Object.values(names as Record<string, string>)[0] ??
      'Font'
    )
  }

  const subsetFont = new opentype.Font({
    familyName: getFamilyName(font.names.fontFamily),
    styleName: getFamilyName(font.names.fontSubfamily) || 'Regular',
    unitsPerEm: font.unitsPerEm,
    ascender: font.ascender,
    descender: font.descender,
    glyphs,
  })

  return subsetFont
}

// ─────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────
export async function processFont(
  file: File,
  chars: string,
  outputFormat: OutputFormat,
): Promise<ConvertResult> {
  if (!(file instanceof File)) {
    throw Object.assign(new Error('フォントファイルが選択されていません。'), {
      code: 'no_file',
    })
  }
  if (chars.trim().length === 0) {
    throw Object.assign(new Error('サブセット対象の文字が選択されていません。'), {
      code: 'no_chars',
    })
  }

  // Load
  let opentypeBuffer: ArrayBuffer
  try {
    opentypeBuffer = await readToOpentypeBuffer(file)
  } catch (err) {
    if (err instanceof Error) throw err
    throw new Error('フォントファイルの読み込みに失敗しました。')
  }

  // Parse
  let font: opentype.Font
  try {
    font = opentype.parse(opentypeBuffer)
  } catch (err) {
    throw Object.assign(
      new Error('フォントのパースに失敗しました。対応フォーマット（TTF/OTF/WOFF/WOFF2）か確認してください。'),
      { code: 'parse_error', cause: err },
    )
  }

  // Subset
  let subsetFont: opentype.Font
  try {
    subsetFont = buildSubsetFont(font, chars)
  } catch (err) {
    throw Object.assign(new Error('サブセット処理に失敗しました。'), {
      code: 'conversion_error',
      cause: err,
    })
  }

  const glyphCount = subsetFont.glyphs.length

  // Serialize to TTF ArrayBuffer first
  let ttfBuffer: ArrayBuffer
  try {
    ttfBuffer = (subsetFont as unknown as { toArrayBuffer(): ArrayBuffer }).toArrayBuffer()
  } catch (err) {
    throw Object.assign(new Error('TTFへの変換に失敗しました。'), {
      code: 'conversion_error',
      cause: err,
    })
  }

  // Convert to requested format
  let outputBuffer: ArrayBuffer
  try {
    if (outputFormat === 'ttf') {
      outputBuffer = ttfBuffer
    } else if (outputFormat === 'woff') {
      outputBuffer = ttfToWoff(ttfBuffer)
    } else {
      // woff2
      try {
        const compressed = await compressWithWoff2(new Uint8Array(ttfBuffer))
        outputBuffer = compressed.buffer.slice(
          compressed.byteOffset,
          compressed.byteOffset + compressed.byteLength,
        ) as ArrayBuffer
      } catch (error) {
        const detail = getErrorMessage(error)

        if (isWoff2LoadError(error)) {
          throw Object.assign(
            new Error(
              `WOFF2ライブラリが利用できません。TTFまたはWOFFを選択してください。 (${detail})`,
            ),
            { code: 'wasm_error' },
          )
        }

        throw Object.assign(new Error(`WOFF2への変換に失敗しました。 (${detail})`), {
          code: 'conversion_error',
        })
      }
    }
  } catch (err) {
    if (err instanceof Error) throw err
    throw Object.assign(new Error(`${outputFormat.toUpperCase()}への変換に失敗しました。`), {
      code: 'conversion_error',
    })
  }

  // Build result
  const baseName = file.name.replace(/\.[^.]+$/, '')
  const fileName = `${baseName}_subset.${outputFormat}`
  const mimeTypes: Record<OutputFormat, string> = {
    ttf: 'font/ttf',
    woff: 'font/woff',
    woff2: 'font/woff2',
  }
  const blob = new Blob([outputBuffer], { type: mimeTypes[outputFormat] })
  const url = URL.createObjectURL(blob)

  return {
    url,
    fileName,
    format: outputFormat,
    originalSize: file.size,
    subsetSize: outputBuffer.byteLength,
    glyphCount,
  }
}
