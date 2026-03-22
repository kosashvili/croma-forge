import type { Variable, VariableValue, RawTokenValue } from '@/lib/types/token.types'

interface ResolveOptions {
  variables: Map<string, Variable>
  modeId: string
  maxDepth?: number
}

interface ResolvedAlias {
  value: RawTokenValue | null
  chain: string[]  // variable ids in resolution chain
  error?: 'circular' | 'missing'
}

/**
 * Resolve a variable's alias chain to its final raw value for a given mode.
 */
export function resolveAlias(startId: string, options: ResolveOptions): ResolvedAlias {
  const { variables, modeId, maxDepth = 20 } = options
  const chain: string[] = [startId]
  const visited = new Set<string>([startId])

  let currentId = startId

  for (let i = 0; i < maxDepth; i++) {
    const variable = variables.get(currentId)
    if (!variable) {
      return { value: null, chain, error: 'missing' }
    }

    const value = getValueForMode(variable, modeId)
    if (!value) return { value: null, chain }

    if (!value.isAlias) {
      return { value: value.rawValue ?? null, chain }
    }

    if (!value.aliasTargetId) {
      return { value: null, chain, error: 'missing' }
    }

    if (visited.has(value.aliasTargetId)) {
      return { value: null, chain, error: 'circular' }
    }

    visited.add(value.aliasTargetId)
    chain.push(value.aliasTargetId)
    currentId = value.aliasTargetId
  }

  return { value: null, chain, error: 'circular' }
}

function getValueForMode(variable: Variable, modeId: string): VariableValue | undefined {
  return variable.values.find(v => v.modeId === modeId)
    ?? variable.values[0]  // fallback to first mode
}

/**
 * Get display string for a resolved value.
 */
export function getResolvedDisplayValue(value: RawTokenValue | null, type: string): string {
  if (value === null || value === undefined) return '—'

  if (type === 'COLOR' && typeof value === 'object' && value !== null) {
    const c = value as { r: number; g: number; b: number; a: number }
    const r = Math.round(c.r).toString(16).padStart(2, '0')
    const g = Math.round(c.g).toString(16).padStart(2, '0')
    const b = Math.round(c.b).toString(16).padStart(2, '0')
    return `#${r}${g}${b}`
  }

  return String(value)
}
