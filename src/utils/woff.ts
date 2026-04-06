/**
 * TTF/OTF ArrayBuffer → WOFF ArrayBuffer
 * WOFF spec: https://www.w3.org/TR/WOFF/
 * Uses pako.deflate (zlib format = RFC 1950) for table compression.
 */
import { deflate } from 'pako'

interface TtfTable {
  tag: number
  tagStr: string
  checksum: number
  offset: number
  length: number
}

interface WoffTable extends TtfTable {
  compData: Uint8Array
  compLength: number
}

function readTag(view: DataView, offset: number): string {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3),
  )
}

export function ttfToWoff(ttfBuffer: ArrayBuffer): ArrayBuffer {
  const view = new DataView(ttfBuffer)
  const sfVersion = view.getUint32(0)
  const numTables = view.getUint16(4)

  // Parse table directory (each entry = 16 bytes, starting at offset 12)
  const tables: TtfTable[] = []
  for (let i = 0; i < numTables; i++) {
    const base = 12 + i * 16
    tables.push({
      tag: view.getUint32(base),
      tagStr: readTag(view, base),
      checksum: view.getUint32(base + 4),
      offset: view.getUint32(base + 8),
      length: view.getUint32(base + 12),
    })
  }

  // Compress each table with zlib (deflate with zlib header)
  const woffTables: WoffTable[] = tables.map((table) => {
    const rawData = new Uint8Array(ttfBuffer, table.offset, table.length)
    const compressed = deflate(rawData) // zlib format (RFC 1950)
    // Only use compressed if it's actually smaller
    const useCompressed = compressed.length < rawData.length
    const compData = useCompressed ? compressed : new Uint8Array(rawData)
    return {
      ...table,
      compData,
      compLength: useCompressed ? compressed.length : table.length,
    }
  })

  // Calculate total WOFF size
  // Header: 44 bytes, table directory: 20 * numTables bytes
  const headerSize = 44
  const dirSize = 20 * numTables
  let dataOffset = headerSize + dirSize

  const tableOffsets: number[] = []
  for (const wt of woffTables) {
    tableOffsets.push(dataOffset)
    // Tables must be padded to 4-byte boundaries
    dataOffset += Math.ceil(wt.compLength / 4) * 4
  }
  const totalSize = dataOffset

  // Calculate totalSfntSize (uncompressed sfnt)
  const sfntDirectorySize = 12 + 16 * numTables
  let totalSfntSize = sfntDirectorySize
  for (const t of tables) {
    totalSfntSize += Math.ceil(t.length / 4) * 4
  }

  // Write WOFF
  const woffBuffer = new ArrayBuffer(totalSize)
  const woffView = new DataView(woffBuffer)
  const woffBytes = new Uint8Array(woffBuffer)

  // WOFF Header (44 bytes)
  woffView.setUint32(0, 0x774f4646) // signature: 'wOFF'
  woffView.setUint32(4, sfVersion) // flavor (same as sfnt version)
  woffView.setUint32(8, totalSize) // length
  woffView.setUint16(12, numTables) // numTables
  woffView.setUint16(14, 0) // reserved
  woffView.setUint32(16, totalSfntSize) // totalSfntSize
  woffView.setUint16(20, 1) // majorVersion
  woffView.setUint16(22, 0) // minorVersion
  woffView.setUint32(24, 0) // metaOffset
  woffView.setUint32(28, 0) // metaLength
  woffView.setUint32(32, 0) // metaOrigLength
  woffView.setUint32(36, 0) // privOffset
  woffView.setUint32(40, 0) // privLength

  // Table directory (20 bytes each)
  let dirOffset = headerSize
  for (let i = 0; i < woffTables.length; i++) {
    const wt = woffTables[i]
    woffView.setUint32(dirOffset, wt.tag) // tag
    woffView.setUint32(dirOffset + 4, tableOffsets[i]) // offset (absolute in WOFF file)
    woffView.setUint32(dirOffset + 8, wt.compLength) // compLength
    woffView.setUint32(dirOffset + 12, wt.length) // origLength
    woffView.setUint32(dirOffset + 16, wt.checksum) // origChecksum
    dirOffset += 20

    // Write table data at computed offset
    woffBytes.set(wt.compData, tableOffsets[i])
  }

  return woffBuffer
}
