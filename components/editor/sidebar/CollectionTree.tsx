'use client'

import { useMemo } from 'react'
import { useTokenStore } from '@/lib/store/tokenStore'
import { useEditorStore } from '@/lib/store/editorStore'
import { buildTokenTree, filterVariables } from '@/lib/utils/tokenTree'
import { TokenTreeItem, TokenGroupItem } from './TokenTreeItem'
import type { TokenGroup } from '@/lib/types/token.types'

export function CollectionTree() {
  const { collections, activeCollectionId, activeModeId } = useTokenStore()
  const { searchQuery, typeFilter, layerFilter } = useEditorStore()

  const collection = collections.find(c => c.id === activeCollectionId)

  const filteredVars = useMemo(() => {
    if (!collection) return []
    let vars = collection.variables
    if (typeFilter) vars = vars.filter(v => v.type === typeFilter)
    if (layerFilter) vars = vars.filter(v => v.layer === layerFilter)
    if (searchQuery) vars = filterVariables(vars, searchQuery)
    return vars
  }, [collection, typeFilter, layerFilter, searchQuery])

  const tree = useMemo(() => buildTokenTree(filteredVars), [filteredVars])

  if (!collection) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 text-center px-4 py-8">
        <p className="text-[12px] text-[var(--text-tertiary)]">No collection selected</p>
      </div>
    )
  }

  if (filteredVars.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 text-center px-4 py-8">
        <p className="text-[12px] text-[var(--text-tertiary)]">
          {searchQuery || typeFilter || layerFilter ? 'No tokens match' : 'No tokens yet'}
        </p>
      </div>
    )
  }

  function renderGroup(group: TokenGroup, depth = 0): React.ReactNode {
    const children = Object.values(group.children)
    return (
      <>
        {group.variables.map(v => (
          <TokenTreeItem key={v.id} variable={v} activeModeId={activeModeId ?? undefined} depth={depth} />
        ))}
        {children.map(child => (
          <TokenGroupItem
            key={child.path.join('/')}
            name={child.name}
            path={child.path}
            variables={child.variables}
            activeModeId={activeModeId ?? undefined}
            depth={depth}
          />
        ))}
      </>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto py-1 px-1">
      {renderGroup(tree)}
    </div>
  )
}
