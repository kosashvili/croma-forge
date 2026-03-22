'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'

type Mode = 'login' | 'register'

export function DevLoginForm() {
  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!email) return
    if (mode === 'register' && !name.trim()) return
    setLoading(true)
    setError('')
    const result = await signIn('dev-credentials', {
      email,
      name: mode === 'register' ? name.trim() : '',
      redirect: false,
    })
    setLoading(false)
    if (result?.error) {
      setError('Failed. Make sure the database is set up.')
    } else {
      router.push('/')
    }
  }

  function switchMode(m: Mode) {
    setMode(m)
    setError('')
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex-1 h-px" style={{ background: 'var(--border-default)' }} />
        <span className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-wider">Dev only</span>
        <div className="flex-1 h-px" style={{ background: 'var(--border-default)' }} />
      </div>

      {/* Tabs */}
      <div
        className="flex rounded-lg p-0.5 mb-3"
        style={{ background: 'var(--bg-overlay)', border: '1px solid var(--border-default)' }}
      >
        {(['login', 'register'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => switchMode(m)}
            className="flex-1 h-7 rounded-md text-[11px] font-medium capitalize transition-all duration-150"
            style={
              mode === m
                ? { background: 'var(--bg-elevated)', color: 'var(--text-primary)', boxShadow: 'var(--shadow-sm)' }
                : { color: 'var(--text-tertiary)' }
            }
          >
            {m}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        {mode === 'register' && (
          <input
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-9 rounded-lg px-3 text-[12px] outline-none transition-colors"
            style={{
              background: 'var(--bg-overlay)',
              border: '1px solid var(--border-default)',
              color: 'var(--text-primary)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--accent-primary)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--border-default)')}
          />
        )}
        <input
          type="email"
          placeholder="dev@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-9 rounded-lg px-3 text-[12px] outline-none transition-colors"
          style={{
            background: 'var(--bg-overlay)',
            border: '1px solid var(--border-default)',
            color: 'var(--text-primary)',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--accent-primary)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--border-default)')}
        />
        {error && (
          <p className="text-[11px]" style={{ color: 'var(--error)' }}>{error}</p>
        )}
        <button
          type="submit"
          disabled={loading || !email || (mode === 'register' && !name.trim())}
          className="w-full h-9 rounded-lg text-[12px] font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-40"
          style={{
            background: 'var(--bg-overlay)',
            border: '1px solid var(--border-strong)',
            color: 'var(--text-secondary)',
          }}
        >
          {loading ? '…' : mode === 'login' ? 'Sign in (dev)' : 'Register (dev)'}
        </button>
      </form>
    </div>
  )
}
