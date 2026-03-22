'use client'

import { memo } from 'react'
import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath } from '@xyflow/react'
import type { EdgeProps } from '@xyflow/react'
import type { AliasEdge as AliasEdgeType } from '@/lib/types/flow.types'

const TYPE_EDGE_COLORS: Record<string, string> = {
  COLOR: '#ec4899',
  NUMBER: '#6366f1',
  FLOAT: '#8b5cf6',
  STRING: '#10b981',
  BOOLEAN: '#f59e0b',
}

export const AliasEdge = memo(({
  id, sourceX, sourceY, targetX, targetY,
  sourcePosition, targetPosition, data, selected,
}: EdgeProps<AliasEdgeType>) => {
  const [edgePath] = getSmoothStepPath({
    sourceX, sourceY, targetX, targetY,
    sourcePosition, targetPosition,
    borderRadius: 6,
  })

  const color = data?.sourceType ? TYPE_EDGE_COLORS[data.sourceType] ?? '#6366f1' : '#6366f1'

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: color,
          strokeWidth: selected ? 2 : 1.5,
          strokeDasharray: '4 3',
          opacity: selected ? 1 : 0.5,
        }}
        markerEnd={`url(#arrow-${id})`}
      />
      <defs>
        <marker
          id={`arrow-${id}`}
          viewBox="0 0 10 10"
          refX="10"
          refY="5"
          markerUnits="strokeWidth"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill={color} opacity={0.7} />
        </marker>
      </defs>
    </>
  )
})
AliasEdge.displayName = 'AliasEdge'
