'use client'

import { useState } from 'react'
import { login } from '../actions'
import Link from 'next/link'

export default function LoginPage() {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const formData = new FormData(e.target)
    const result = await login(formData)
    if (result?.error) setError(result.error)
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--brutal-dark)' }}>
      {/* Background grid */}
      <div className="fixed inset-0 opacity-5"
        style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-black tracking-tighter" style={{ color: 'var(--brutal-orange)' }}>
            CHRONOS
          </h1>
          <p className="font-mono text-sm mt-2" style={{ color: 'var(--brutal-muted)' }}>
            REAL-TIME KANBAN PLATFORM
          </p>
        </div>

        {/* Card */}
        <div className="neo-card p-8">
          <h2 className="text-2xl font-black mb-1 tracking-tight">SIGN IN</h2>
          <p className="font-mono text-xs mb-6" style={{ color: 'var(--brutal-muted)' }}>
            Welcome back, agent.
          </p>

          {error && (
            <div className="mb-4 p-3 border-2 border-red-500 bg-red-900/20 font-mono text-sm text-red-400">
              ⚠ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: 'var(--brutal-muted)' }}>
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder="you@company.com"
                className="neo-input w-full px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs font-semibold mb-1 uppercase tracking-widest" style={{ color: 'var(--brutal-muted)' }}>
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="neo-input w-full px-4 py-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="neo-btn w-full py-3 text-sm"
              style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
            >
              {loading ? '[ AUTHENTICATING... ]' : '[ SIGN IN ]'}
            </button>
          </form>

          <p className="mt-6 text-center font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
            No account?{' '}
            <Link href="/auth/signup" className="underline" style={{ color: 'var(--brutal-green)' }}>
              CREATE ONE
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
