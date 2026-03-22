import type { Variable } from '@/lib/types/token.types'

export type DependencyMap = Map<string, Set<string>>

/**
 * Build a directed graph where edges mean "A references B" (A depends on B).
 * Map key = variable id, value = set of variable ids that key directly aliases.
 */
export function buildDependencyGraph(variables: Variable[]): DependencyMap {
  const graph: DependencyMap = new Map()

  for (const variable of variables) {
    graph.set(variable.id, new Set())
    for (const value of variable.values) {
      if (value.isAlias && value.aliasTargetId) {
        graph.get(variable.id)!.add(value.aliasTargetId)
      }
    }
  }

  return graph
}

/**
 * Get all variables that directly or transitively depend on `targetId`.
 */
export function getDependents(graph: DependencyMap, targetId: string): Set<string> {
  const dependents = new Set<string>()

  for (const [id, deps] of graph) {
    if (deps.has(targetId)) {
      dependents.add(id)
    }
  }

  // Transitive search
  const toVisit = Array.from(dependents)
  while (toVisit.length > 0) {
    const current = toVisit.pop()!
    for (const [id, deps] of graph) {
      if (!dependents.has(id) && deps.has(current)) {
        dependents.add(id)
        toVisit.push(id)
      }
    }
  }

  return dependents
}

/**
 * Get the full alias chain from a variable up to its root primitive.
 */
export function getAncestors(graph: DependencyMap, startId: string): string[] {
  const chain: string[] = []
  const visited = new Set<string>()
  let current = startId

  while (current && !visited.has(current)) {
    visited.add(current)
    const deps = graph.get(current)
    if (!deps || deps.size === 0) break

    const next = Array.from(deps)[0]
    chain.push(next)
    current = next
  }

  return chain
}
