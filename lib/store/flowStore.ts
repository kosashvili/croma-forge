'use client'

import { create } from 'zustand'
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react'
import type { NodeChange, EdgeChange, Viewport } from '@xyflow/react'
import type { AppNode, AppEdge } from '@/lib/types/flow.types'
import { buildFlowGraph } from '@/lib/utils/flowBuilder'
import type { Collection } from '@/lib/types/token.types'

interface FlowState {
  nodes: AppNode[]
  edges: AppEdge[]
  viewport: Viewport
  highlightedNodeIds: Set<string>

  onNodesChange: (changes: NodeChange<AppNode>[]) => void
  onEdgesChange: (changes: EdgeChange<AppEdge>[]) => void
  setViewport: (viewport: Viewport) => void
  syncFromCollections: (collections: Collection[]) => void
  highlightDependencies: (nodeIds: string[]) => void
  clearHighlight: () => void
  updateNodePosition: (id: string, x: number, y: number) => void
}

export const useFlowStore = create<FlowState>()((set, get) => ({
  nodes: [],
  edges: [],
  viewport: { x: 0, y: 0, zoom: 1 },
  highlightedNodeIds: new Set(),

  onNodesChange(changes) {
    set(state => ({
      nodes: applyNodeChanges(changes, state.nodes) as AppNode[],
    }))
  },

  onEdgesChange(changes) {
    set(state => ({
      edges: applyEdgeChanges(changes, state.edges) as AppEdge[],
    }))
  },

  setViewport(viewport) {
    set({ viewport })
  },

  syncFromCollections(collections) {
    const { nodes: newNodes, edges: newEdges } = buildFlowGraph(collections)
    // Preserve existing node positions
    const currentNodes = get().nodes
    const posMap = new Map(currentNodes.map(n => [n.id, n.position]))

    const mergedNodes = newNodes.map(n => ({
      ...n,
      position: posMap.get(n.id) ?? n.position,
    })) as AppNode[]

    set({ nodes: mergedNodes, edges: newEdges })
  },

  highlightDependencies(nodeIds) {
    set({ highlightedNodeIds: new Set(nodeIds) })
  },

  clearHighlight() {
    set({ highlightedNodeIds: new Set() })
  },

  updateNodePosition(id, x, y) {
    set(state => ({
      nodes: state.nodes.map(n =>
        n.id === id ? { ...n, position: { x, y } } : n
      ) as AppNode[],
    }))
  },
}))
