'use client'

import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { nanoid } from 'nanoid'
import type {
  Collection,
  Mode,
  Variable,
  VariableValue,
  TokenType,
  TokenLayer,
  RawTokenValue,
  CreateVariableInput,
  ValidationResult,
  ValidationError,
  ValidationWarning,
} from '@/lib/types/token.types'
import { buildDependencyGraph, getDependents } from '@/lib/utils/dependencyGraph'
import { detectCycle } from '@/lib/utils/circularDetector'

// ── State ─────────────────────────────────────────────────────────────────────

interface TokenState {
  collections: Collection[]
  activeCollectionId: string | null
  activeModeId: string | null
  isDirty: boolean
  validationResult: ValidationResult

  // ── Collection actions
  addCollection: (name: string, projectId: string) => Collection
  updateCollection: (id: string, patch: Partial<Pick<Collection, 'name'>>) => void
  deleteCollection: (id: string) => void
  setActiveCollection: (id: string | null) => void

  // ── Mode actions
  addMode: (collectionId: string, name: string) => Mode
  updateMode: (id: string, name: string) => void
  deleteMode: (id: string) => void
  setActiveMode: (id: string | null) => void

  // ── Variable actions
  addVariable: (input: CreateVariableInput) => Variable
  updateVariable: (id: string, patch: Partial<Pick<Variable, 'name' | 'type' | 'layer' | 'description' | 'posX' | 'posY'>>) => void
  deleteVariable: (id: string) => void
  renameVariable: (id: string, newName: string) => void

  // ── Variable value actions
  setVariableValue: (variableId: string, modeId: string, rawValue: RawTokenValue) => void
  setVariableAlias: (variableId: string, modeId: string, targetId: string) => boolean
  clearVariableAlias: (variableId: string, modeId: string) => void

  // ── Bulk / utility
  loadCollections: (collections: Collection[]) => void
  validate: () => ValidationResult
  markClean: () => void

  // ── Getters
  getVariable: (id: string) => Variable | undefined
  getCollection: (id: string) => Collection | undefined
  getAllVariables: () => Variable[]
  getVariablesMap: () => Map<string, Variable>
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useTokenStore = create<TokenState>()(
  immer((set, get) => ({
    collections: [],
    activeCollectionId: null,
    activeModeId: null,
    isDirty: false,
    validationResult: { valid: true, errors: [], warnings: [] },

    // ── Collections ──────────────────────────────────────────────────────────

    addCollection(name, projectId) {
      const collection: Collection = {
        id: nanoid(),
        name,
        projectId,
        modes: [],
        variables: [],
      }
      set(state => {
        state.collections.push(collection)
        state.isDirty = true
      })
      return collection
    },

    updateCollection(id, patch) {
      set(state => {
        const col = state.collections.find(c => c.id === id)
        if (col) Object.assign(col, patch)
        state.isDirty = true
      })
    },

    deleteCollection(id) {
      set(state => {
        state.collections = state.collections.filter(c => c.id !== id)
        if (state.activeCollectionId === id) state.activeCollectionId = null
        state.isDirty = true
      })
    },

    setActiveCollection(id) {
      set(state => {
        state.activeCollectionId = id
        // Auto-select first mode
        if (id) {
          const col = state.collections.find(c => c.id === id)
          state.activeModeId = col?.modes[0]?.id ?? null
        }
      })
    },

    // ── Modes ─────────────────────────────────────────────────────────────────

    addMode(collectionId, name) {
      const mode: Mode = { id: nanoid(), name, collectionId }
      set(state => {
        const col = state.collections.find(c => c.id === collectionId)
        if (col) {
          col.modes.push(mode)
          // Add empty values for all existing variables
          for (const variable of col.variables) {
            variable.values.push({
              id: nanoid(),
              variableId: variable.id,
              modeId: mode.id,
              isAlias: false,
            })
          }
        }
        state.isDirty = true
      })
      return mode
    },

    updateMode(id, name) {
      set(state => {
        for (const col of state.collections) {
          const mode = col.modes.find(m => m.id === id)
          if (mode) { mode.name = name; break }
        }
        state.isDirty = true
      })
    },

    deleteMode(id) {
      set(state => {
        for (const col of state.collections) {
          col.modes = col.modes.filter(m => m.id !== id)
          for (const variable of col.variables) {
            variable.values = variable.values.filter(v => v.modeId !== id)
          }
        }
        if (state.activeModeId === id) state.activeModeId = null
        state.isDirty = true
      })
    },

    setActiveMode(id) {
      set(state => { state.activeModeId = id })
    },

    // ── Variables ─────────────────────────────────────────────────────────────

    addVariable(input) {
      const variable: Variable = {
        id: nanoid(),
        name: input.name,
        type: input.type,
        layer: input.layer,
        collectionId: input.collectionId,
        description: input.description,
        posX: input.posX ?? 0,
        posY: input.posY ?? 0,
        values: [],
      }
      set(state => {
        const col = state.collections.find(c => c.id === input.collectionId)
        if (col) {
          // Create empty value for each mode
          variable.values = col.modes.map(mode => ({
            id: nanoid(),
            variableId: variable.id,
            modeId: mode.id,
            isAlias: false,
          }))
          col.variables.push(variable)
        }
        state.isDirty = true
      })
      return variable
    },

    updateVariable(id, patch) {
      set(state => {
        const col = state.collections.find(c => c.variables.some(v => v.id === id))
        if (col) {
          const variable = col.variables.find(v => v.id === id)
          if (variable) Object.assign(variable, patch)
        }
        state.isDirty = true
      })
    },

    deleteVariable(id) {
      set(state => {
        for (const col of state.collections) {
          col.variables = col.variables.filter(v => v.id !== id)
          // Clear any alias references to this variable
          for (const variable of col.variables) {
            for (const value of variable.values) {
              if (value.aliasTargetId === id) {
                value.isAlias = false
                value.aliasTargetId = undefined
              }
            }
          }
        }
        state.isDirty = true
      })
    },

    renameVariable(id, newName) {
      set(state => {
        for (const col of state.collections) {
          const variable = col.variables.find(v => v.id === id)
          if (variable) {
            variable.name = newName
            break
          }
        }
        state.isDirty = true
      })
    },

    // ── Values ────────────────────────────────────────────────────────────────

    setVariableValue(variableId, modeId, rawValue) {
      set(state => {
        for (const col of state.collections) {
          const variable = col.variables.find(v => v.id === variableId)
          if (variable) {
            const existing = variable.values.find(v => v.modeId === modeId)
            if (existing) {
              existing.isAlias = false
              existing.aliasTargetId = undefined
              existing.rawValue = rawValue
            } else {
              variable.values.push({
                id: nanoid(),
                variableId,
                modeId,
                isAlias: false,
                rawValue,
              })
            }
            break
          }
        }
        state.isDirty = true
      })
    },

    setVariableAlias(variableId, modeId, targetId) {
      const allVars = get().getAllVariables()
      const graph = buildDependencyGraph(allVars)
      const { hasCycle } = detectCycle(graph, variableId, targetId)
      if (hasCycle) return false

      set(state => {
        for (const col of state.collections) {
          const variable = col.variables.find(v => v.id === variableId)
          if (variable) {
            const existing = variable.values.find(v => v.modeId === modeId)
            if (existing) {
              existing.isAlias = true
              existing.aliasTargetId = targetId
              existing.rawValue = undefined
            } else {
              variable.values.push({
                id: nanoid(),
                variableId,
                modeId,
                isAlias: true,
                aliasTargetId: targetId,
              })
            }
            break
          }
        }
        state.isDirty = true
      })
      return true
    },

    clearVariableAlias(variableId, modeId) {
      set(state => {
        for (const col of state.collections) {
          const variable = col.variables.find(v => v.id === variableId)
          if (variable) {
            const value = variable.values.find(v => v.modeId === modeId)
            if (value) {
              value.isAlias = false
              value.aliasTargetId = undefined
            }
            break
          }
        }
        state.isDirty = true
      })
    },

    // ── Bulk ──────────────────────────────────────────────────────────────────

    loadCollections(collections) {
      set(state => {
        state.collections = collections
        state.activeCollectionId = collections[0]?.id ?? null
        state.activeModeId = collections[0]?.modes[0]?.id ?? null
        state.isDirty = false
      })
    },

    validate() {
      const allVars = get().getAllVariables()
      const graph = buildDependencyGraph(allVars)
      const errors: ValidationError[] = []
      const warnings: ValidationWarning[] = []

      // Check circular dependencies
      for (const variable of allVars) {
        for (const value of variable.values) {
          if (value.isAlias && value.aliasTargetId) {
            const { hasCycle, cyclePath } = detectCycle(graph, variable.id, value.aliasTargetId)
            if (hasCycle) {
              errors.push({
                type: 'CIRCULAR_DEPENDENCY',
                variableId: variable.id,
                message: `Circular dependency detected in "${variable.name}"`,
                cyclePath,
              })
            }
            // Check missing alias targets
            if (!get().getVariable(value.aliasTargetId)) {
              errors.push({
                type: 'INVALID_ALIAS',
                variableId: variable.id,
                message: `Alias target not found for "${variable.name}"`,
              })
            }
          }
        }
      }

      // Check orphan tokens (no values set)
      for (const variable of allVars) {
        const hasAnyValue = variable.values.some(v => v.rawValue !== undefined || v.isAlias)
        if (!hasAnyValue) {
          warnings.push({
            type: 'ORPHAN_TOKEN',
            variableId: variable.id,
            message: `"${variable.name}" has no values set`,
          })
        }
      }

      // Unused tokens (no one aliases them, and they're semantic/component)
      const allAliasTargets = new Set(
        allVars.flatMap(v => v.values.map(val => val.aliasTargetId).filter(Boolean))
      )
      for (const variable of allVars) {
        if (
          variable.layer !== 'PRIMITIVE' &&
          !allAliasTargets.has(variable.id)
        ) {
          warnings.push({
            type: 'UNUSED_TOKEN',
            variableId: variable.id,
            message: `"${variable.name}" is not referenced by any other token`,
          })
        }
      }

      const result = { valid: errors.length === 0, errors, warnings }
      set(state => { state.validationResult = result })
      return result
    },

    markClean() {
      set(state => { state.isDirty = false })
    },

    // ── Getters ───────────────────────────────────────────────────────────────

    getVariable(id) {
      for (const col of get().collections) {
        const v = col.variables.find(v => v.id === id)
        if (v) return v
      }
      return undefined
    },

    getCollection(id) {
      return get().collections.find(c => c.id === id)
    },

    getAllVariables() {
      return get().collections.flatMap(c => c.variables)
    },

    getVariablesMap() {
      const map = new Map<string, Variable>()
      for (const variable of get().getAllVariables()) {
        map.set(variable.id, variable)
      }
      return map
    },
  }))
)
