'use client'

import { memo } from 'react'
import { Database } from 'lucide-react'
import type { NodeProps } from '@xyflow/react'
import type { CollectionNode as CollectionNodeType } from '@/lib/types/flow.types'

export const CollectionNode = memo(({ data }: NodeProps<CollectionNodeType>) => {
  return (
    <div
      className="rounded-xl"
      style={{
        background: 'rgba(20,20,20,0.6)',
        border: '1px solid var(--border-default)',
        backdropFilter: 'blur(8px)',
        width: '100%',
        height: '100%',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-2 px-4 py-3 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div
          className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          <Database size={12} style={{ color: 'var(--accent-primary)' }} />
        </div>
        <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
          {data.name}
        </span>
        <div className="flex items-center gap-2 ml-auto flex-shrink-0">
          {data.modes.map(mode => (
            <span
              key={mode.id}
              className="chip"
              style={{ background: 'var(--bg-overlay)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}
            >
              {mode.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
})
CollectionNode.displayName = 'CollectionNode'
