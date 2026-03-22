// ── Enums ─────────────────────────────────────────────────────────────────────

export type TokenType = 'COLOR' | 'NUMBER' | 'FLOAT' | 'STRING' | 'BOOLEAN'
export type TokenLayer = 'PRIMITIVE' | 'SEMANTIC' | 'COMPONENT'

// ── Color ─────────────────────────────────────────────────────────────────────

export interface ColorValue {
  r: number  // 0-255
  g: number
  b: number
  a: number  // 0-1
}

// ── Raw Token Value ───────────────────────────────────────────────────────────

export type RawTokenValue = ColorValue | number | string | boolean

// ── Variable Value ────────────────────────────────────────────────────────────

export interface VariableValue {
  id: string
  variableId: string
  modeId: string
  isAlias: boolean
  rawValue?: RawTokenValue
  aliasTargetId?: string
}

// ── Variable ──────────────────────────────────────────────────────────────────

export interface Variable {
  id: string
  name: string           // "colors/primary/500" — slash-based hierarchy
  type: TokenType
  layer: TokenLayer
  collectionId: string
  description?: string
  values: VariableValue[]
  posX: number
  posY: number
  metadata?: Record<string, unknown>
}

// ── Mode ──────────────────────────────────────────────────────────────────────

export interface Mode {
  id: string
  name: string           // "Light" | "Dark" | "Brand A"
  collectionId: string
}

// ── Collection ────────────────────────────────────────────────────────────────

export interface Collection {
  id: string
  name: string
  projectId: string
  modes: Mode[]
  variables: Variable[]
}

// ── Project ───────────────────────────────────────────────────────────────────

export interface Project {
  id: string
  name: string
  description?: string
  userId: string
  collections: Collection[]
  createdAt: string
  updatedAt: string
  _count?: {
    collections: number
  }
}

// ── Create Inputs ─────────────────────────────────────────────────────────────

export interface CreateCollectionInput {
  name: string
  projectId: string
}

export interface CreateModeInput {
  name: string
  collectionId: string
}

export interface CreateVariableInput {
  name: string
  type: TokenType
  layer: TokenLayer
  collectionId: string
  description?: string
  posX?: number
  posY?: number
}

export interface SetVariableValueInput {
  variableId: string
  modeId: string
  isAlias: boolean
  rawValue?: RawTokenValue
  aliasTargetId?: string
}

// ── Token Hierarchy Helpers ───────────────────────────────────────────────────

export interface TokenGroup {
  name: string
  path: string[]
  variables: Variable[]
  children: Record<string, TokenGroup>
}

// ── Validation ────────────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
  warnings: ValidationWarning[]
}

export interface ValidationError {
  type: 'CIRCULAR_DEPENDENCY' | 'INVALID_ALIAS' | 'TYPE_MISMATCH'
  variableId: string
  message: string
  cyclePath?: string[]
}

export interface ValidationWarning {
  type: 'ORPHAN_TOKEN' | 'UNUSED_TOKEN' | 'MISSING_MODE_VALUE'
  variableId: string
  message: string
}

// ── Export Format ─────────────────────────────────────────────────────────────

export interface ExportVariableValue {
  isAlias: boolean
  value?: string | number | boolean  // hex for colors, raw for others
  aliasTarget?: string               // variable name (not id)
}

export interface ExportVariable {
  id: string
  name: string
  type: TokenType
  layer: TokenLayer
  description?: string
  values: Record<string, ExportVariableValue>  // modeId → value
}

export interface ExportMode {
  id: string
  name: string
}

export interface ExportCollection {
  id: string
  name: string
  modes: ExportMode[]
  variables: ExportVariable[]
}

export interface ExportDocument {
  version: '1.0.0'
  format: 'croma-forge'
  meta: {
    exportedAt: string
    projectName: string
  }
  collections: ExportCollection[]
}
