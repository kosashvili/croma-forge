import type { DependencyMap } from './dependencyGraph'

interface CycleResult {
  hasCycle: boolean
  cyclePath: string[]
}

/**
 * DFS-based cycle detection. Returns the cycle path if one is found.
 */
export function detectCycle(
  graph: DependencyMap,
  startId: string,
  targetId: string
): CycleResult {
  // Adding an edge startId → targetId would create a cycle if targetId
  // can already reach startId through the existing graph.
  const visited = new Set<string>()
  const path: string[] = []

  function dfs(current: string): boolean {
    if (current === startId) {
      path.push(current)
      return true
    }
    if (visited.has(current)) return false

    visited.add(current)
    path.push(current)

    const deps = graph.get(current)
    if (deps) {
      for (const dep of deps) {
        if (dfs(dep)) return true
      }
    }

    path.pop()
    return false
  }

  const hasCycle = dfs(targetId)
  return { hasCycle, cyclePath: hasCycle ? path : [] }
}

/**
 * Full graph cycle detection (finds any cycle).
 */
export function detectAllCycles(graph: DependencyMap): string[][] {
  const cycles: string[][] = []
  const visited = new Set<string>()
  const inStack = new Set<string>()

  function dfs(node: string, path: string[]): void {
    visited.add(node)
    inStack.add(node)
    path.push(node)

    const deps = graph.get(node) ?? new Set()
    for (const dep of deps) {
      if (!visited.has(dep)) {
        dfs(dep, path)
      } else if (inStack.has(dep)) {
        // Found cycle — extract it
        const cycleStart = path.indexOf(dep)
        cycles.push(path.slice(cycleStart))
      }
    }

    path.pop()
    inStack.delete(node)
  }

  for (const node of graph.keys()) {
    if (!visited.has(node)) {
      dfs(node, [])
    }
  }

  return cycles
}
