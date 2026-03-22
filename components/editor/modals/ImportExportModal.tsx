'use client'

import { useRef, useState } from 'react'
import { useEditorStore } from '@/lib/store/editorStore'
import { useTokenStore } from '@/lib/store/tokenStore'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { exportToJSON, downloadJSON, parseImportJSON } from '@/lib/utils/exportUtils'
import type { Project } from '@/lib/types/token.types'
import { toast } from 'sonner'
import { Download, Upload, FileJson } from 'lucide-react'

interface ImportExportModalProps {
  project: Project
}

export function ImportExportModal({ project }: ImportExportModalProps) {
  const { isImportOpen, isExportOpen, closeImport, closeExport } = useEditorStore()
  const { collections, loadCollections } = useTokenStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importError, setImportError] = useState('')

  const isOpen = isImportOpen || isExportOpen

  const handleClose = () => {
    if (isImportOpen) closeImport()
    if (isExportOpen) closeExport()
    setImportError('')
  }

  const handleExport = () => {
    const doc = exportToJSON(collections, project.name)
    downloadJSON(doc, `${project.name.replace(/\s+/g, '-').toLowerCase()}-tokens.json`)
    toast.success('Tokens exported')
    handleClose()
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const json = JSON.parse(text)
      const doc = parseImportJSON(json)

      if (!doc) {
        setImportError('Invalid format. Expected a Croma Forge JSON file.')
        return
      }

      // Convert export format back to Collection objects
      const importedCollections = doc.collections.map(col => ({
        id: col.id,
        name: col.name,
        projectId: project.id,
        modes: col.modes.map(m => ({ ...m, collectionId: col.id })),
        variables: col.variables.map(v => ({
          id: v.id,
          name: v.name,
          type: v.type,
          layer: v.layer,
          collectionId: col.id,
          description: v.description,
          posX: 0,
          posY: 0,
          values: col.modes.map(mode => {
            const modeVal = v.values[mode.id]
            return {
              id: `${v.id}-${mode.id}`,
              variableId: v.id,
              modeId: mode.id,
              isAlias: modeVal?.isAlias ?? false,
              rawValue: !modeVal?.isAlias ? (modeVal?.value as any) : undefined,
              aliasTargetId: modeVal?.isAlias ? modeVal.aliasTarget : undefined,
            }
          }),
        })),
      }))

      loadCollections(importedCollections)
      toast.success(`Imported ${importedCollections.length} collection${importedCollections.length !== 1 ? 's' : ''}`)
      handleClose()
    } catch (err) {
      setImportError('Failed to parse file. Make sure it is valid JSON.')
    }
  }

  return (
    <Modal
      open={isOpen}
      onOpenChange={(open) => !open && handleClose()}
      title={isExportOpen ? 'Export Tokens' : 'Import Tokens'}
      size="sm"
    >
      <div className="mt-4">
        {isExportOpen && (
          <div className="flex flex-col gap-4">
            <div
              className="rounded-lg p-4 border flex items-start gap-3"
              style={{ background: 'var(--bg-overlay)', borderColor: 'var(--border-default)' }}
            >
              <FileJson size={20} style={{ color: 'var(--accent-primary)' }} className="flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-medium text-[var(--text-primary)] mb-1">
                  Croma Forge JSON
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Exports all {collections.length} collection{collections.length !== 1 ? 's' : ''} with modes, variables, and alias references. Compatible with W3C DTCG structure.
                </p>
              </div>
            </div>
            <Button variant="default" className="w-full" onClick={handleExport}>
              <Download size={13} />
              Download JSON
            </Button>
          </div>
        )}

        {isImportOpen && (
          <div className="flex flex-col gap-4">
            <p className="text-[12px] text-[var(--text-secondary)]">
              Import a Croma Forge JSON file. This will replace all current collections.
            </p>
            {importError && (
              <p className="text-[12px] text-[var(--status-error)] bg-[var(--status-error)]/10 px-3 py-2 rounded-lg">
                {importError}
              </p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13} />
              Choose JSON file
            </Button>
          </div>
        )}
      </div>
    </Modal>
  )
}
