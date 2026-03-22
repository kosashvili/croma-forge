'use client'

import { useEffect, useState, useCallback } from 'react'
import { Plus, Layers, Search, LogOut } from 'lucide-react'
import { signOut } from 'next-auth/react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ProjectCard } from '@/components/dashboard/ProjectCard'
import { CreateProjectModal } from '@/components/dashboard/CreateProjectModal'
import type { Project } from '@/lib/types/token.types'
import { toast } from 'sonner'

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects')
      const data = await res.json()
      setProjects(data.data ?? [])
    } catch {
      toast.error('Failed to load projects')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  const handleCreate = async (name: string, description?: string) => {
    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error)
    setProjects(prev => [data.data, ...prev])
    toast.success(`"${name}" created`)
  }

  const handleDelete = async (id: string) => {
    const project = projects.find(p => p.id === id)
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setProjects(prev => prev.filter(p => p.id !== id))
      toast.success(`"${project?.name}" deleted`)
    } catch {
      toast.error('Failed to delete project')
    }
  }

  const handleRename = async (id: string, name: string) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      if (!res.ok) throw new Error()
      setProjects(prev => prev.map(p => p.id === id ? { ...p, name } : p))
      toast.success('Renamed')
    } catch {
      toast.error('Failed to rename')
    }
  }

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[var(--bg-base)] flex flex-col overflow-auto">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
          >
            <Layers size={14} className="text-white" />
          </div>
          <span className="text-[14px] font-semibold text-[var(--text-primary)]">Croma Forge</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-48">
            <Input
              placeholder="Search projects…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              icon={<Search size={12} />}
            />
          </div>
          <Button variant="default" size="md" onClick={() => setIsCreateOpen(true)}>
            <Plus size={13} />
            New project
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => signOut({ callbackUrl: '/login' })}
            title="Sign out"
          >
            <LogOut size={14} />
          </Button>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-8 py-8 max-w-6xl w-full mx-auto">
        <div className="mb-6">
          <h1 className="text-[20px] font-bold text-[var(--text-primary)]">Projects</h1>
          <p className="text-[12px] text-[var(--text-secondary)] mt-0.5">
            {projects.length} project{projects.length !== 1 ? 's' : ''}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] h-[148px] animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)' }}
            >
              <Layers size={24} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <p className="text-[14px] font-medium text-[var(--text-secondary)] mb-1">
              {search ? 'No projects found' : 'No projects yet'}
            </p>
            <p className="text-[12px] text-[var(--text-tertiary)] mb-4">
              {search ? 'Try a different search' : 'Create your first design token project'}
            </p>
            {!search && (
              <Button variant="default" onClick={() => setIsCreateOpen(true)}>
                <Plus size={13} />
                Create project
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* New project card */}
            <button
              onClick={() => setIsCreateOpen(true)}
              className="rounded-xl border border-dashed border-[var(--border-default)] bg-transparent h-[148px] flex flex-col items-center justify-center gap-2 text-[var(--text-tertiary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:bg-[rgba(99,102,241,0.04)] transition-all duration-150 cursor-pointer"
            >
              <Plus size={20} />
              <span className="text-[12px] font-medium">New project</span>
            </button>

            {filtered.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                onDelete={handleDelete}
                onRename={handleRename}
              />
            ))}
          </div>
        )}
      </main>

      <CreateProjectModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onCreate={handleCreate}
      />
    </div>
  )
}
