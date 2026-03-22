'use client'

import { create } from 'zustand'
import type { TokenType, TokenLayer } from '@/lib/types/token.types'

interface EditorState {
  // Selection
  selectedVariableId: string | null
  selectedCollectionId: string | null
  hoveredVariableId: string | null

  // Panel state
  leftPanelWidth: number
  rightPanelWidth: number
  isLeftPanelOpen: boolean
  isRightPanelOpen: boolean

  // Search + filter
  searchQuery: string
  typeFilter: TokenType | null
  layerFilter: TokenLayer | null

  // UI modals
  isCreateCollectionOpen: boolean
  isCreateVariableOpen: boolean
  isImportOpen: boolean
  isExportOpen: boolean

  // Actions
  selectVariable: (id: string | null) => void
  selectCollection: (id: string | null) => void
  hoverVariable: (id: string | null) => void
  setLeftPanelWidth: (w: number) => void
  setRightPanelWidth: (w: number) => void
  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  setSearchQuery: (q: string) => void
  setTypeFilter: (type: TokenType | null) => void
  setLayerFilter: (layer: TokenLayer | null) => void
  openCreateCollection: () => void
  closeCreateCollection: () => void
  openCreateVariable: () => void
  closeCreateVariable: () => void
  openImport: () => void
  closeImport: () => void
  openExport: () => void
  closeExport: () => void
}

export const useEditorStore = create<EditorState>()((set) => ({
  selectedVariableId: null,
  selectedCollectionId: null,
  hoveredVariableId: null,
  leftPanelWidth: 280,
  rightPanelWidth: 320,
  isLeftPanelOpen: true,
  isRightPanelOpen: true,
  searchQuery: '',
  typeFilter: null,
  layerFilter: null,
  isCreateCollectionOpen: false,
  isCreateVariableOpen: false,
  isImportOpen: false,
  isExportOpen: false,

  selectVariable: (id) => set({ selectedVariableId: id }),
  selectCollection: (id) => set({ selectedCollectionId: id }),
  hoverVariable: (id) => set({ hoveredVariableId: id }),
  setLeftPanelWidth: (w) => set({ leftPanelWidth: w }),
  setRightPanelWidth: (w) => set({ rightPanelWidth: w }),
  toggleLeftPanel: () => set(s => ({ isLeftPanelOpen: !s.isLeftPanelOpen })),
  toggleRightPanel: () => set(s => ({ isRightPanelOpen: !s.isRightPanelOpen })),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setTypeFilter: (type) => set({ typeFilter: type }),
  setLayerFilter: (layer) => set({ layerFilter: layer }),
  openCreateCollection: () => set({ isCreateCollectionOpen: true }),
  closeCreateCollection: () => set({ isCreateCollectionOpen: false }),
  openCreateVariable: () => set({ isCreateVariableOpen: true }),
  closeCreateVariable: () => set({ isCreateVariableOpen: false }),
  openImport: () => set({ isImportOpen: true }),
  closeImport: () => set({ isImportOpen: false }),
  openExport: () => set({ isExportOpen: true }),
  closeExport: () => set({ isExportOpen: false }),
}))
