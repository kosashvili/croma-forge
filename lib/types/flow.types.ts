import type { Node, Edge } from '@xyflow/react'
import type { TokenType, TokenLayer, Variable, Collection, Mode, VariableValue } from './token.types'

// ── Node Data Types ───────────────────────────────────────────────────────────

export interface CollectionNodeData {
  collectionId: string
  name: string
  modesCount: number
  variablesCount: number
  modes: Mode[]
  [key: string]: unknown
}

export interface TokenNodeData {
  variableId: string
  name: string
  type: TokenType
  layer: TokenLayer
  collectionId: string
  description?: string
  values: VariableValue[]
  hasAlias: boolean
  aliasTargetId?: string
  resolvedValue?: string  // for display
  [key: string]: unknown
}

export interface ModeGroupNodeData {
  modeId: string
  name: string
  collectionId: string
  [key: string]: unknown
}

// ── Typed React Flow Nodes ────────────────────────────────────────────────────

export type CollectionNode = Node<CollectionNodeData, 'collection-node'>
export type PrimitiveNode = Node<TokenNodeData, 'primitive-node'>
export type SemanticNode = Node<TokenNodeData, 'semantic-node'>
export type ComponentNode = Node<TokenNodeData, 'component-node'>
export type ModeGroupNode = Node<ModeGroupNodeData, 'mode-group-node'>

export type AppNode =
  | CollectionNode
  | PrimitiveNode
  | SemanticNode
  | ComponentNode
  | ModeGroupNode

// ── Typed React Flow Edges ────────────────────────────────────────────────────

export interface AliasEdgeData {
  sourceType: TokenType
  label?: string
  [key: string]: unknown
}

export interface DependencyEdgeData {
  [key: string]: unknown
}

export type AliasEdge = Edge<AliasEdgeData, 'alias-edge'>
export type DependencyEdge = Edge<DependencyEdgeData, 'dependency-edge'>

export type AppEdge = AliasEdge | DependencyEdge

// ── Flow Builder Output ───────────────────────────────────────────────────────

export interface FlowGraph {
  nodes: AppNode[]
  edges: AppEdge[]
}

// ── Node Type Map ─────────────────────────────────────────────────────────────

export const layerToNodeType: Record<TokenLayer, string> = {
  PRIMITIVE: 'primitive-node',
  SEMANTIC: 'semantic-node',
  COMPONENT: 'component-node',
}
