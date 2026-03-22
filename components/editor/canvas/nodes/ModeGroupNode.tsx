'use client'

import { memo } from 'react'
import type { NodeProps } from '@xyflow/react'
import type { ModeGroupNode as ModeGroupNodeType } from '@/lib/types/flow.types'

export const ModeGroupNode = memo(({ data }: NodeProps<ModeGroupNodeType>) => {
  return (
    <div
      className="px-3 py-1.5 rounded-lg text-[11px] font-medium"
      style={{
        background: 'var(--bg-overlay)',
        border: '1px solid var(--border-default)',
        color: 'var(--text-secondary)',
      }}
    >
      {data.name}
    </div>
  )
})
ModeGroupNode.displayName = 'ModeGroupNode'
