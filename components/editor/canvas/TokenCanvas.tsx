'use client'

import { useCallback, useEffect, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  addEdge,
} from '@xyflow/react'
import type { Connection, NodeMouseHandler } from '@xyflow/react'
import '@xyflow/react/dist/style.css'

import { useFlowStore } from '@/lib/store/flowStore'
import { useTokenStore } from '@/lib/store/tokenStore'
import { useEditorStore } from '@/lib/store/editorStore'

import { CollectionNode } from './nodes/CollectionNode'
import { PrimitiveTokenNode, SemanticTokenNode, ComponentTokenNode } from './nodes/TokenNode'
import { AliasEdge } from './edges/AliasEdge'
import { CanvasToolbar } from './CanvasToolbar'

import { toast } from 'sonner'

const nodeTypes = {
  'collection-node': CollectionNode,
  'primitive-node': PrimitiveTokenNode,
  'semantic-node': SemanticTokenNode,
  'component-node': ComponentTokenNode,
}

const edgeTypes = {
  'alias-edge': AliasEdge,
}

export function TokenCanvas() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    syncFromCollections,
  } = useFlowStore()

  const { collections, setVariableAlias } = useTokenStore()
  const { selectVariable } = useEditorStore()

  // Sync token store → flow graph whenever collections change
  useEffect(() => {
    syncFromCollections(collections)
  }, [collections, syncFromCollections])

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return

      const sourceVarId = connection.source.replace('token-', '')
      const targetVarId = connection.target.replace('token-', '')

      // Get first mode from source collection
      const allVars = collections.flatMap(c => c.variables)
      const targetVar = allVars.find(v => v.id === targetVarId)
      if (!targetVar || !targetVar.values[0]) {
        toast.error('Cannot create alias here')
        return
      }

      const modeId = targetVar.values[0].modeId
      const success = setVariableAlias(targetVarId, modeId, sourceVarId)

      if (!success) {
        toast.error('Circular dependency detected — alias not created')
      } else {
        toast.success('Alias created')
      }
    },
    [collections, setVariableAlias]
  )

  const onNodeClick: NodeMouseHandler = useCallback(
    (_, node) => {
      if (node.type !== 'collection-node') {
        const varId = node.id.replace('token-', '')
        selectVariable(varId)
      }
    },
    [selectVariable]
  )

  const defaultEdgeOptions = useMemo(
    () => ({
      type: 'alias-edge',
      animated: true,
    }),
    []
  )

  return (
    <div className="flex-1 relative h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.15, duration: 400 }}
        minZoom={0.1}
        maxZoom={2}
        deleteKeyCode={null}  // prevent accidental deletes
        proOptions={{ hideAttribution: true }}
        className="bg-[var(--bg-base)]"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="var(--border-subtle)"
        />
        <Controls showInteractive={false} position="bottom-right" />
        <MiniMap
          position="bottom-left"
          nodeColor={(node) => {
            if (node.type === 'collection-node') return 'var(--bg-overlay)'
            if (node.type === 'primitive-node') return '#3b82f6'
            if (node.type === 'semantic-node') return '#10b981'
            if (node.type === 'component-node') return '#f59e0b'
            return 'var(--bg-elevated)'
          }}
          maskColor="rgba(0,0,0,0.4)"
          style={{ width: 140, height: 90 }}
        />
        <CanvasToolbar />
      </ReactFlow>

      {/* Empty state */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-[14px] text-[var(--text-tertiary)] mb-2">No tokens on canvas</p>
            <p className="text-[12px] text-[var(--text-tertiary)]">
              Add a collection and tokens from the left panel
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
