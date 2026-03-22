'use client'

import { Plus, Download, Upload, LayoutGrid, ZoomIn, ZoomOut, Maximize } from 'lucide-react'
import { useReactFlow } from '@xyflow/react'
import { useEditorStore } from '@/lib/store/editorStore'
import { Button } from '@/components/ui/Button'
import { Tooltip } from '@/components/ui/Tooltip'

export function CanvasToolbar() {
  const { openCreateVariable, openCreateCollection, openImport, openExport } = useEditorStore()
  const { zoomIn, zoomOut, fitView } = useReactFlow()

  return (
    <div
      className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 px-2 py-1.5 rounded-xl"
      style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border-default)',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      <Tooltip content="Add token">
        <Button variant="ghost" size="icon-sm" onClick={openCreateVariable}>
          <Plus size={13} />
        </Button>
      </Tooltip>

      <div className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" />

      <Tooltip content="Zoom in">
        <Button variant="ghost" size="icon-sm" onClick={() => zoomIn()}>
          <ZoomIn size={13} />
        </Button>
      </Tooltip>
      <Tooltip content="Zoom out">
        <Button variant="ghost" size="icon-sm" onClick={() => zoomOut()}>
          <ZoomOut size={13} />
        </Button>
      </Tooltip>
      <Tooltip content="Fit view">
        <Button variant="ghost" size="icon-sm" onClick={() => fitView({ duration: 300 })}>
          <Maximize size={12} />
        </Button>
      </Tooltip>

      <div className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" />

      <Tooltip content="Import JSON">
        <Button variant="ghost" size="icon-sm" onClick={openImport}>
          <Upload size={12} />
        </Button>
      </Tooltip>
      <Tooltip content="Export JSON">
        <Button variant="ghost" size="icon-sm" onClick={openExport}>
          <Download size={12} />
        </Button>
      </Tooltip>
    </div>
  )
}
