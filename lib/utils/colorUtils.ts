import type { ColorValue } from '@/lib/types/token.types'

export function colorToHex(color: ColorValue): string {
  const r = Math.round(color.r).toString(16).padStart(2, '0')
  const g = Math.round(color.g).toString(16).padStart(2, '0')
  const b = Math.round(color.b).toString(16).padStart(2, '0')
  if (color.a < 1) {
    const a = Math.round(color.a * 255).toString(16).padStart(2, '0')
    return `#${r}${g}${b}${a}`
  }
  return `#${r}${g}${b}`
}

export function hexToColor(hex: string): ColorValue {
  const clean = hex.replace('#', '')
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1
  return { r, g, b, a }
}

export function colorToRgba(color: ColorValue): string {
  return `rgba(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}, ${color.a})`
}

export function isValidHex(hex: string): boolean {
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(hex)
}

export function formatTokenValue(value: unknown, type: string): string {
  if (value === null || value === undefined) return '—'
  if (type === 'COLOR' && typeof value === 'object') {
    return colorToHex(value as ColorValue)
  }
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return String(value)
}
