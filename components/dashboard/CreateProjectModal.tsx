'use client'

import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

interface CreateProjectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (name: string, description?: string) => Promise<void>
}

export function CreateProjectModal({ open, onOpenChange, onCreate }: CreateProjectModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) { setError('Name is required'); return }
    setLoading(true)
    try {
      await onCreate(name.trim(), description.trim() || undefined)
      setName(''); setDescription(''); setError('')
      onOpenChange(false)
    } catch {
      setError('Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="New Project"
      description="Create a new design token project."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-4">
        <Input
          label="Project name"
          placeholder="My Design System"
          value={name}
          onChange={e => { setName(e.target.value); setError('') }}
          error={error}
          autoFocus
        />
        <Input
          label="Description (optional)"
          placeholder="A brief description…"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <div className="flex gap-2 justify-end mt-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button type="submit" variant="default" disabled={loading}>
            {loading ? 'Creating…' : 'Create project'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
