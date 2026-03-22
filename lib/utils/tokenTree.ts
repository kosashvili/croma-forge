import type { Variable, TokenGroup } from '@/lib/types/token.types'

/**
 * Convert flat variable list to hierarchical tree based on slash-separated names.
 * e.g. "colors/primary/500" → { colors: { primary: { 500: ... } } }
 */
export function buildTokenTree(variables: Variable[]): TokenGroup {
  const root: TokenGroup = { name: 'root', path: [], variables: [], children: {} }

  for (const variable of variables) {
    const parts = variable.name.split('/')
    let current = root

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]
      if (!current.children[part]) {
        current.children[part] = {
          name: part,
          path: parts.slice(0, i + 1),
          variables: [],
          children: {},
        }
      }
      current = current.children[part]
    }

    current.variables.push(variable)
  }

  return root
}

/**
 * Flatten a token group back to a sorted list.
 */
export function flattenTokenTree(group: TokenGroup): Variable[] {
  const result: Variable[] = [...group.variables]
  for (const child of Object.values(group.children)) {
    result.push(...flattenTokenTree(child))
  }
  return result
}

/**
 * Filter variables by search query (name or description).
 */
export function filterVariables(variables: Variable[], query: string): Variable[] {
  if (!query.trim()) return variables
  const q = query.toLowerCase()
  return variables.filter(
    v =>
      v.name.toLowerCase().includes(q) ||
      (v.description?.toLowerCase().includes(q) ?? false)
  )
}

/**
 * Get unique name prefix segments at a given depth.
 */
export function getNameSegments(name: string): string[] {
  return name.split('/')
}

/**
 * Build suggested new name based on parent path.
 */
export function buildChildName(parentPath: string[], leafName: string): string {
  return [...parentPath, leafName].join('/')
}
