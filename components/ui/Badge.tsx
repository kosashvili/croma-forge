import * as React from 'react'
import { cn } from '@/lib/utils/cn'
import type { TokenType, TokenLayer } from '@/lib/types/token.types'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  variant?: 'default' | 'layer' | 'type'
  layer?: TokenLayer
  type?: TokenType
}

const layerClass: Record<TokenLayer, string> = {
  PRIMITIVE: 'chip chip-primitive',
  SEMANTIC: 'chip chip-semantic',
  COMPONENT: 'chip chip-component',
}

const typeClass: Record<TokenType, string> = {
  COLOR: 'chip chip-color',
  NUMBER: 'chip chip-number',
  FLOAT: 'chip chip-float',
  STRING: 'chip chip-string',
  BOOLEAN: 'chip chip-boolean',
}

export function Badge({ children, className, variant = 'default', layer, type }: BadgeProps) {
  if (variant === 'layer' && layer) {
    return <span className={cn(layerClass[layer], className)}>{children}</span>
  }
  if (variant === 'type' && type) {
    return <span className={cn(typeClass[type], className)}>{children}</span>
  }
  return (
    <span className={cn('chip', 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]', className)}>
      {children}
    </span>
  )
}

export function LayerBadge({ layer }: { layer: TokenLayer }) {
  const labels: Record<TokenLayer, string> = {
    PRIMITIVE: 'Primitive',
    SEMANTIC: 'Semantic',
    COMPONENT: 'Component',
  }
  return <Badge variant="layer" layer={layer}>{labels[layer]}</Badge>
}

export function TypeBadge({ type }: { type: TokenType }) {
  const labels: Record<TokenType, string> = {
    COLOR: 'Color',
    NUMBER: 'Number',
    FLOAT: 'Float',
    STRING: 'String',
    BOOLEAN: 'Boolean',
  }
  return <Badge variant="type" type={type}>{labels[type]}</Badge>
}
