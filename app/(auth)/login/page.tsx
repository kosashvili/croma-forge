import { signIn } from '@/lib/auth'
import { Layers } from 'lucide-react'
import { DevLoginForm } from './DevLoginForm'

export default function LoginPage() {
  const isDev = process.env.NODE_ENV === 'development'
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[var(--bg-base)]">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(var(--border-default) 1px, transparent 1px),
            linear-gradient(90deg, var(--border-default) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Gradient orbs */}
      <div
        className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-10 blur-3xl"
        style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-40 -right-40 w-80 h-80 rounded-full opacity-8 blur-3xl"
        style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }}
      />

      {/* Card */}
      <div className="relative z-10 w-full max-w-[360px] mx-4">
        <div
          className="rounded-2xl border border-[var(--border-default)] p-8 animate-fade-in"
          style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-lg)' }}
        >
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
            >
              <Layers size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Croma Forge
              </h1>
              <p className="text-[11px] text-[var(--text-tertiary)]">
                Design Token Platform
              </p>
            </div>
          </div>

          {/* Tagline */}
          <div className="mb-7">
            <h2 className="text-[22px] font-bold text-[var(--text-primary)] leading-tight mb-2">
              Visual design tokens,
              <br />
              <span style={{ color: 'var(--accent-primary)' }}>engineered.</span>
            </h2>
            <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
              Build, manage, and connect design token systems with Figma Variables logic — visually.
            </p>
          </div>

          {/* Sign in */}
          <form
            action={async () => {
              'use server'
              await signIn('figma', { redirectTo: '/' })
            }}
          >
            <button
              type="submit"
              className="w-full h-10 rounded-lg flex items-center justify-center gap-2.5 font-medium text-[13px] text-white transition-all duration-150 active:scale-[0.98] hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #1e1e1e, #2c2c2c)', border: '1px solid var(--border-strong)' }}
            >
              <FigmaIcon />
              Continue with Figma
            </button>
          </form>

          {isDev && <DevLoginForm />}

          <p className="mt-5 text-[11px] text-[var(--text-tertiary)] text-center">
            By continuing, you agree to our terms of service.
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-[var(--text-tertiary)] mt-4">
          Croma Forge · Design System Tooling
        </p>
      </div>
    </div>
  )
}

function FigmaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 38 57" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19 28.5C19 25.9804 20.0009 23.5641 21.7825 21.7825C23.5641 20.0009 25.9804 19 28.5 19C31.0196 19 33.4359 20.0009 35.2175 21.7825C36.9991 23.5641 38 25.9804 38 28.5C38 31.0196 36.9991 33.4359 35.2175 35.2175C33.4359 36.9991 31.0196 38 28.5 38C25.9804 38 23.5641 36.9991 21.7825 35.2175C20.0009 33.4359 19 31.0196 19 28.5Z" fill="#1ABCFE"/>
      <path d="M0 47.5C0 44.9804 1.00089 42.5641 2.78249 40.7825C4.56408 39.0009 6.98044 38 9.5 38H19V47.5C19 50.0196 17.9991 52.4359 16.2175 54.2175C14.4359 55.9991 12.0196 57 9.5 57C6.98044 57 4.56408 55.9991 2.78249 54.2175C1.00089 52.4359 0 50.0196 0 47.5Z" fill="#0ACF83"/>
      <path d="M19 0V19H28.5C31.0196 19 33.4359 17.9991 35.2175 16.2175C36.9991 14.4359 38 12.0196 38 9.5C38 6.98044 36.9991 4.56408 35.2175 2.78249C33.4359 1.00089 31.0196 0 28.5 0H19Z" fill="#FF7262"/>
      <path d="M0 9.5C0 12.0196 1.00089 14.4359 2.78249 16.2175C4.56408 17.9991 6.98044 19 9.5 19H19V0H9.5C6.98044 0 4.56408 1.00089 2.78249 2.78249C1.00089 4.56408 0 6.98044 0 9.5Z" fill="#F24E1E"/>
      <path d="M0 28.5C0 31.0196 1.00089 33.4359 2.78249 35.2175C4.56408 36.9991 6.98044 38 9.5 38H19V19H9.5C6.98044 19 4.56408 20.0009 2.78249 21.7825C1.00089 23.5641 0 25.9804 0 28.5Z" fill="#A259FF"/>
    </svg>
  )
}
