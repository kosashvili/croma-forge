'use client'

import { ChevronRight } from 'lucide-react'
import type { Variable } from '@/lib/types/token.types'
import { useTokenStore } from '@/lib/store/tokenStore'
import { resolveAlias, getResolvedDisplayValue } from '@/lib/utils/aliasResolver'
import { colorToHex } from '@/lib/utils/colorUtils'

interface AliasChainPreviewProps {
  variable: Variable
  modeId?: string
}

export function AliasChainPreview({ variable, modeId }: AliasChainPreviewProps) {
  const { getVariablesMap, collections } = useTokenStore()

  const activeMode = modeId ?? variable.values[0]?.modeId
  if (!activeMode) return null

  const hasAlias = variable.values.some(v => v.modeId === activeMode && v.isAlias)
  if (!hasAlias) return null

  const varsMap = getVariablesMap()
  const { value, chain, error } = resolveAlias(variable.id, {
    variables: varsMap,
    modeId: activeMode,
  })

  const chainVars = chain.map(id => varsMap.get(id)).filter(Boolean) as Variable[]
  const displayValue = getResolvedDisplayValue(value, variable.type)

  let colorPreview: string | null = null
  if (variable.type === 'COLOR' && value && typeof value === 'object') {
    try { colorPreview = colorToHex(value as { r: number; g: number; b: number; a: number }) }
    catch { /* ignore */ }
  }

  return (
    <div
      className="rounded-lg p-2.5 border"
      style={{
        background: 'var(--bg-overlay)',
        borderColor: error ? 'var(--status-error)' : 'var(--border-subtle)',
      }}
    >
      <p className="section-label mb-2">
        {error === 'circular' ? '⚠ Circular Alias' : 'Alias Chain'}
      </p>

      {/* Chain */}
      <div className="flex items-center gap-1 flex-wrap">
        {chainVars.map((v, i) => (
          <div key={v.id} className="flex items-center gap-1">
            <span
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{
                background: 'var(--bg-hover)',
                color: i === 0 ? 'var(--text-secondary)' : 'var(--text-tertiary)',
              }}
            >
              {v.name.split('/').pop()}
            </span>
            {i < chainVars.length - 1 && (
              <ChevronRight size={8} style={{ color: 'var(--text-tertiary)' }} />
            )}
          </div>
        ))}
      </div>

      {/* Resolved value */}
      {!error && value !== null && (
        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[var(--border-subtle)]">
          {colorPreview && (
            <span
              className="w-3.5 h-3.5 rounded-sm ring-1 ring-black/20"
              style={{ background: colorPreview }}
            />
          )}
          <span className="text-[11px] font-mono text-[var(--text-secondary)]">
            → {displayValue}
          </span>
        </div>
      )}

      {error === 'circular' && (
        <p className="text-[10px] text-[var(--status-error)] mt-1">
          Circular dependency — this alias cannot be resolved
        </p>
      )}
      {error === 'missing' && (
        <p className="text-[10px] text-[var(--status-warning)] mt-1">
          Alias target not found
        </p>
      )}
    </div>
  )
}
