'use client'

import { useState, useCallback } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { Layers, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useEditorStore } from '@/lib/store/editorStore'
import { useTokenStore } from '@/lib/store/tokenStore'
import { TokenBrowser } from './sidebar/TokenBrowser'
import { TokenCanvas } from './canvas/TokenCanvas'
import { InspectorPanel } from './inspector/InspectorPanel'
import { CreateVariableModal } from './modals/CreateVariableModal'
import { ImportExportModal } from './modals/ImportExportModal'
import { Button } from '@/components/ui/Button'
import { Tooltip } from '@/components/ui/Tooltip'
import type { Project } from '@/lib/types/token.types'

interface EditorLayoutProps {
  project: Project
}

export function EditorLayout({ project }: EditorLayoutProps) {
  const {
    isLeftPanelOpen,
    isRightPanelOpen,
    toggleLeftPanel,
    toggleRightPanel,
    isCreateVariableOpen,
    isImportOpen,
    isExportOpen,
  } = useEditorStore()

  const { validationResult, isDirty } = useTokenStore()

  const errorCount = validationResult.errors.length
  const warningCount = validationResult.warnings.length

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--bg-base)]">
      {/* Top bar */}
      <header
        className="flex items-center justify-between px-4 border-b flex-shrink-0"
        style={{
          height: 44,
          background: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Left: nav */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 group">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              <Layers size={12} className="text-white" />
            </div>
          </Link>
          <span style={{ color: 'var(--border-strong)' }}>/</span>
          <span className="text-[13px] font-medium text-[var(--text-primary)]">
            {project.name}
          </span>
          {isDirty && (
            <span className="text-[10px] text-[var(--text-tertiary)]">● unsaved</span>
          )}
        </div>

        {/* Right: actions */}
        <div className="flex items-center gap-2">
          {(errorCount > 0 || warningCount > 0) && (
            <Tooltip content={`${errorCount} error${errorCount !== 1 ? 's' : ''}, ${warningCount} warning${warningCount !== 1 ? 's' : ''}`}>
              <div className="flex items-center gap-1 px-2 h-6 rounded-md" style={{ background: errorCount > 0 ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)' }}>
                <AlertCircle size={11} style={{ color: errorCount > 0 ? 'var(--status-error)' : 'var(--status-warning)' }} />
                <span className="text-[11px]" style={{ color: errorCount > 0 ? 'var(--status-error)' : 'var(--status-warning)' }}>
                  {errorCount > 0 ? `${errorCount} error${errorCount !== 1 ? 's' : ''}` : `${warningCount} warning${warningCount !== 1 ? 's' : ''}`}
                </span>
              </div>
            </Tooltip>
          )}

          {/* Panel toggles */}
          <Tooltip content={isLeftPanelOpen ? 'Hide sidebar' : 'Show sidebar'}>
            <Button variant="ghost" size="icon-sm" onClick={toggleLeftPanel}>
              {isLeftPanelOpen ? <ChevronLeft size={13} /> : <ChevronRight size={13} />}
            </Button>
          </Tooltip>
          <Tooltip content={isRightPanelOpen ? 'Hide inspector' : 'Show inspector'}>
            <Button variant="ghost" size="icon-sm" onClick={toggleRightPanel}>
              {isRightPanelOpen ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
            </Button>
          </Tooltip>
        </div>
      </header>

      {/* Main 3-panel area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        {isLeftPanelOpen && <TokenBrowser projectId={project.id} />}

        {/* Canvas */}
        <ReactFlowProvider>
          <TokenCanvas />
        </ReactFlowProvider>

        {/* Right panel */}
        {isRightPanelOpen && <InspectorPanel />}
      </div>

      {/* Modals */}
      <CreateVariableModal />
      {(isImportOpen || isExportOpen) && <ImportExportModal project={project} />}
    </div>
  )
}
