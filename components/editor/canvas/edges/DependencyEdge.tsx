'use client'

import { memo } from 'react'
import { BaseEdge, getStraightPath } from '@xyflow/react'
import type { EdgeProps } from '@xyflow/react'
import type { DependencyEdge as DependencyEdgeType } from '@/lib/types/flow.types'

export const DependencyEdge = memo(({
  id, sourceX, sourceY, targetX, targetY, selected,
}: EdgeProps<DependencyEdgeType>) => {
  const [edgePath] = getStraightPath({ sourceX, sourceY, targetX, targetY })

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      style={{
        stroke: 'var(--border-strong)',
        strokeWidth: selected ? 1.5 : 1,
        strokeDasharray: '2 4',
        opacity: 0.4,
      }}
    />
  )
})
DependencyEdge.displayName = 'DependencyEdge'
