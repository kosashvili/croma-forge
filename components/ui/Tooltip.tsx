'use client'

import * as React from 'react'
import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { cn } from '@/lib/utils/cn'

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={600}>
      {children}
    </TooltipPrimitive.Provider>
  )
}

interface TooltipProps {
  children: React.ReactNode
  content: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
}

export function Tooltip({ children, content, side = 'top' }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className={cn(
            'bg-[var(--bg-overlay)] text-[var(--text-primary)] text-[11px] px-2 py-1',
            'rounded-md border border-[var(--border-default)] shadow-[var(--shadow-md)]',
            'z-[100] animate-fade-in max-w-[200px]'
          )}
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-[var(--border-default)]" />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}
