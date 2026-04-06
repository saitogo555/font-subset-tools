import { PRESETS } from '../utils/charsets'
import type { PresetKey } from '../types'

interface SubsetSelectorProps {
  selected: Set<PresetKey>
  onToggle: (key: PresetKey) => void
  onSelectAll: () => void
  onClearAll: () => void
}

const GROUP_LABELS: Record<string, string> = {
  japanese: '日本語',
  latin: 'ラテン文字',
  symbols: '記号・その他',
}

const GROUPS = ['japanese', 'latin', 'symbols'] as const

export default function SubsetSelector({
  selected,
  onToggle,
  onSelectAll,
  onClearAll,
}: SubsetSelectorProps) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-base font-semibold" style={{ color: 'var(--color-text-heading)' }}>
          文字セット
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer"
            style={{
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
          >
            すべて選択
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer"
            style={{
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
          >
            すべて解除
          </button>
        </div>
      </div>

      {GROUPS.map((group) => {
        const items = PRESETS.filter((p) => p.group === group)
        return (
          <div key={group} className="space-y-2">
            <p className="text-xs font-medium tracking-wide uppercase" style={{ color: 'var(--color-text-muted)' }}>
              {GROUP_LABELS[group]}
            </p>
            <div className="flex flex-wrap gap-2">
              {items.map((preset) => {
                const isSelected = selected.has(preset.key)
                return (
                  <button
                    key={preset.key}
                    type="button"
                    onClick={() => onToggle(preset.key)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-all duration-150 cursor-pointer"
                    style={
                      isSelected
                        ? {
                            background: 'var(--color-accent)',
                            borderColor: 'var(--color-accent)',
                            color: '#fff',
                          }
                        : {
                            background: 'transparent',
                            borderColor: 'var(--color-border)',
                            color: 'var(--color-text-base)',
                          }
                    }
                  >
                    {preset.label}
                    <span
                      className="text-xs font-normal tabular-nums"
                      style={{
                        opacity: 0.75,
                      }}
                    >
                      {preset.count.toLocaleString()}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
