'use client'

import { useState } from 'react'
import { ChevronRight, Circle, Hash, ToggleLeft, Type, Blend } from 'lucide-react'
import type { Variable, TokenType } from '@/lib/types/token.types'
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

const TYPE_COLORS: Record<TokenType, string> = {
  COLOR: 'var(--type-color)',
  NUMBER: 'var(--type-number)',
  FLOAT: 'var(--type-float)',
  STRING: 'var(--type-string)',
  BOOLEAN: 'var(--type-boolean)',
}

interface TokenTreeItemProps {
  variable: Variable
  activeModeId?: string
  depth?: number
}

export function TokenTreeItem({ variable, activeModeId, depth = 0 }: TokenTreeItemProps) {
  const { selectedVariableId, selectVariable } = useEditorStore()
  const isSelected = selectedVariableId === variable.id
  const Icon = TYPE_ICONS[variable.type]
  const iconColor = TYPE_COLORS[variable.type]

  // Get value preview for active mode
  const value = activeModeId
    ? variable.values.find(v => v.modeId === activeModeId)
    : variable.values[0]

  const nameParts = variable.name.split('/')
  const displayName = nameParts[nameParts.length - 1]

  return (
    <button
      onClick={() => selectVariable(isSelected ? null : variable.id)}
      className={cn(
        'w-full flex items-center gap-2 h-7 px-2 rounded-md text-left',
        'transition-colors duration-75 group',
        isSelected
          ? 'bg-[rgba(99,102,241,0.12)] text-[var(--text-primary)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
      )}
      style={{ paddingLeft: `${8 + depth * 12}px` }}
    >
      {/* Type icon / color swatch */}
      {variable.type === 'COLOR' && value && !value.isAlias && value.rawValue ? (
        <span
          className="w-3 h-3 rounded-sm flex-shrink-0 ring-1 ring-black/20"
          style={{ background: colorToHex(value.rawValue as { r: number; g: number; b: number; a: number }) }}
        />
      ) : (
        <Icon size={11} style={{ color: iconColor }} className="flex-shrink-0" />
      )}

      {/* Name */}
      <span className="text-[12px] truncate flex-1">{displayName}</span>

      {/* Alias indicator */}
      {value?.isAlias && (
        <span className="text-[10px] text-[var(--text-tertiary)] flex-shrink-0 opacity-0 group-hover:opacity-100">
          alias
        </span>
      )}

      {/* Layer dot */}
      <span
        className="w-1.5 h-1.5 rounded-full flex-shrink-0 opacity-60"
        style={{
          background:
            variable.layer === 'PRIMITIVE'
              ? 'var(--layer-primitive)'
              : variable.layer === 'SEMANTIC'
              ? 'var(--layer-semantic)'
              : 'var(--layer-component)',
        }}
      />
    </button>
  )
}

interface TokenGroupItemProps {
  name: string
  path: string[]
  variables: Variable[]
  activeModeId?: string
  depth?: number
}

export function TokenGroupItem({ name, path, variables, activeModeId, depth = 0 }: TokenGroupItemProps) {
  const [isOpen, setIsOpen] = useState(depth < 2)

  if (variables.length === 0) return null

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-1.5 h-6 px-2 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
        style={{ paddingLeft: `${8 + depth * 12}px` }}
      >
        <ChevronRight
          size={10}
          className={cn('transition-transform duration-100 flex-shrink-0', isOpen && 'rotate-90')}
        />
        <span className="text-[11px] font-medium truncate">{name}</span>
        <span className="text-[10px] opacity-50 ml-auto">{variables.length}</span>
      </button>

      {isOpen && (
        <div>
          {variables.map(v => (
            <TokenTreeItem key={v.id} variable={v} activeModeId={activeModeId} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}
