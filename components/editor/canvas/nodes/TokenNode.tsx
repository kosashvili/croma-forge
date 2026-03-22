'use client'

import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { Circle, Hash, ToggleLeft, Type, Blend, Link2 } from 'lucide-react'
import type { NodeProps } from '@xyflow/react'
import type { TokenNodeData, PrimitiveNode, SemanticNode, ComponentNode } from '@/lib/types/flow.types'
import type { TokenType } from '@/lib/types/token.types'
import { useEditorStore } from '@/lib/store/editorStore'
import { colorToHex } from '@/lib/utils/colorUtils'
import { cn } from '@/lib/utils/cn'

const TYPE_ICONS: Record<TokenType, React.ElementType> = {
  COLOR: Circle,
  NUMBER: Hash,
  FLOAT: Blend,
  STRING: Type,
  BOOLEAN: ToggleLeft,
}

const LAYER_COLORS = {
  PRIMITIVE: { border: 'rgba(59,130,246,0.3)', accent: '#3b82f6' },
  SEMANTIC: { border: 'rgba(16,185,129,0.3)', accent: '#10b981' },
  COMPONENT: { border: 'rgba(245,158,11,0.3)', accent: '#f59e0b' },
}

type TokenNodeProps = NodeProps<PrimitiveNode> | NodeProps<SemanticNode> | NodeProps<ComponentNode>

function BaseTokenNode({ data, selected }: TokenNodeProps) {
  const { selectedVariableId } = useEditorStore()
  const isSelected = selected || selectedVariableId === data.variableId

  const Icon = TYPE_ICONS[data.type]
  const layerColor = LAYER_COLORS[data.layer]
  const nameParts = data.name.split('/')
  const displayName = nameParts[nameParts.length - 1]
  const displayPath = nameParts.slice(0, -1).join('/')

  // Get preview value
  const firstValue = data.values[0]
  let colorPreview: string | null = null
  if (data.type === 'COLOR' && firstValue && !firstValue.isAlias && firstValue.rawValue) {
    try {
      colorPreview = colorToHex(firstValue.rawValue as { r: number; g: number; b: number; a: number })
    } catch { /* ignore */ }
  }

  return (
    <div
      className={cn('rounded-lg select-none transition-all duration-100')}
      style={{
        background: 'var(--bg-elevated)',
        border: `1px solid ${isSelected ? layerColor.accent : layerColor.border}`,
        boxShadow: isSelected ? `0 0 0 2px ${layerColor.accent}33` : 'var(--shadow-sm)',
        minWidth: 200,
        maxWidth: 220,
      }}
    >
      {/* Source handle (top, for primitive/semantic to emit) */}
      {(data.layer === 'PRIMITIVE' || data.layer === 'SEMANTIC') && (
        <Handle
          type="source"
          position={Position.Right}
          style={{
            background: layerColor.accent,
            border: '2px solid var(--bg-elevated)',
          }}
        />
      )}

      {/* Target handle (left, for semantic/component to receive) */}
      {(data.layer === 'SEMANTIC' || data.layer === 'COMPONENT') && (
        <Handle
          type="target"
          position={Position.Left}
          style={{
            background: layerColor.accent,
            border: '2px solid var(--bg-elevated)',
          }}
        />
      )}

      {/* Header */}
      <div
        className="flex items-center gap-2 px-3 py-2 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {colorPreview ? (
          <span
            className="w-3.5 h-3.5 rounded-sm flex-shrink-0 ring-1 ring-black/20"
            style={{ background: colorPreview }}
          />
        ) : (
          <Icon size={12} style={{ color: layerColor.accent }} className="flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          {displayPath && (
            <p className="text-[9px] text-[var(--text-tertiary)] truncate leading-none mb-0.5">
              {displayPath}
            </p>
          )}
          <p className="text-[12px] font-medium text-[var(--text-primary)] truncate leading-tight">
            {displayName}
          </p>
        </div>
        {data.hasAlias && (
          <Link2 size={10} style={{ color: layerColor.accent }} className="flex-shrink-0 opacity-70" />
        )}
      </div>

      {/* Values preview */}
      <div className="px-3 py-1.5">
        {data.values.slice(0, 2).map((val, i) => (
          <div key={i} className="flex items-center gap-1.5 py-0.5">
            {val.isAlias ? (
              <span className="text-[10px] text-[var(--text-tertiary)] italic truncate">
                → alias
              </span>
            ) : val.rawValue !== undefined ? (
              <span className="text-[10px] font-mono text-[var(--text-secondary)] truncate">
                {data.type === 'COLOR' && typeof val.rawValue === 'object'
                  ? colorToHex(val.rawValue as { r: number; g: number; b: number; a: number })
                  : String(val.rawValue)}
              </span>
            ) : (
              <span className="text-[10px] text-[var(--text-tertiary)]">—</span>
            )}
          </div>
        ))}
        {data.values.length > 2 && (
          <span className="text-[10px] text-[var(--text-tertiary)]">
            +{data.values.length - 2} more modes
          </span>
        )}
      </div>

      {/* Layer indicator */}
      <div
        className="absolute top-0 left-0 w-1 h-full rounded-l-lg"
        style={{ background: layerColor.accent, opacity: 0.6 }}
      />
    </div>
  )
}

export const PrimitiveTokenNode = memo((props: NodeProps<PrimitiveNode>) => <BaseTokenNode {...props} />)
export const SemanticTokenNode = memo((props: NodeProps<SemanticNode>) => <BaseTokenNode {...props} />)
export const ComponentTokenNode = memo((props: NodeProps<ComponentNode>) => <BaseTokenNode {...props} />)

PrimitiveTokenNode.displayName = 'PrimitiveTokenNode'
SemanticTokenNode.displayName = 'SemanticTokenNode'
ComponentTokenNode.displayName = 'ComponentTokenNode'
