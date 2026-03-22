'use client'

import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import { Layers, MoreHorizontal, Trash2, Edit3 } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import type { Project } from '@/lib/types/token.types'
import { cn } from '@/lib/utils/cn'

interface ProjectCardProps {
  project: Project
  onDelete: (id: string) => void
  onRename: (id: string, name: string) => void
}

export function ProjectCard({ project, onDelete, onRename }: ProjectCardProps) {
  const varCount = project.collections?.reduce(
    (sum, c) => sum + (c.variables?.length ?? 0),
    0
  ) ?? 0
  const collectionCount = project._count?.collections ?? project.collections?.length ?? 0

  return (
    <Link href={`/editor/${project.id}`} className="group block">
      <div
        className={cn(
          'relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]',
          'p-4 transition-all duration-150',
          'hover:border-[var(--border-default)] hover:bg-[var(--bg-elevated)]',
          'hover:shadow-[var(--shadow-md)]'
        )}
      >
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
          style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))', border: '1px solid rgba(99,102,241,0.2)' }}
        >
          <Layers size={18} style={{ color: 'var(--accent-primary)' }} />
        </div>

        {/* Name */}
        <h3 className="text-[13px] font-semibold text-[var(--text-primary)] mb-0.5 truncate pr-6">
          {project.name}
        </h3>

        {/* Description */}
        {project.description && (
          <p className="text-[11px] text-[var(--text-secondary)] mb-3 line-clamp-1">
            {project.description}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-3 mt-2">
          <span className="text-[11px] text-[var(--text-tertiary)]">
            {collectionCount} collection{collectionCount !== 1 ? 's' : ''}
          </span>
          <span className="text-[var(--border-strong)]">·</span>
          <span className="text-[11px] text-[var(--text-tertiary)]">
            {varCount} variable{varCount !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Updated */}
        <p className="text-[11px] text-[var(--text-tertiary)] mt-1">
          Updated {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
        </p>

        {/* Menu */}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                className="w-6 h-6 rounded-md flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
                onClick={e => e.preventDefault()}
              >
                <MoreHorizontal size={13} />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                className="z-50 min-w-[140px] rounded-lg bg-[var(--bg-overlay)] border border-[var(--border-default)] shadow-[var(--shadow-lg)] p-1 animate-fade-in"
                sideOffset={4}
                align="end"
              >
                <DropdownMenu.Item
                  className="flex items-center gap-2 h-7 px-2.5 rounded-md text-[12px] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] cursor-pointer outline-none"
                  onSelect={e => {
                    e.preventDefault()
                    const name = prompt('New name:', project.name)
                    if (name && name !== project.name) onRename(project.id, name)
                  }}
                >
                  <Edit3 size={12} />
                  Rename
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="h-px bg-[var(--border-subtle)] my-1" />
                <DropdownMenu.Item
                  className="flex items-center gap-2 h-7 px-2.5 rounded-md text-[12px] text-[var(--status-error)] hover:bg-[var(--status-error)]/10 cursor-pointer outline-none"
                  onSelect={e => {
                    e.preventDefault()
                    if (confirm(`Delete "${project.name}"?`)) onDelete(project.id)
                  }}
                >
                  <Trash2 size={12} />
                  Delete
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>
    </Link>
  )
}
