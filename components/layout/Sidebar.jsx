'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/app/auth/actions'
import { LayoutDashboard, LogOut, Zap } from 'lucide-react'
import ThemeToggle from '@/components/ui/ThemeToggle'

export default function Sidebar({ user, profile, projects = [] }) {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col z-40"
      style={{ background: 'var(--brutal-input)', borderRight: '3px solid var(--brutal-border)' }}>
      {/* Logo */}
      <div className="p-6 border-b-2" style={{ borderColor: 'var(--brutal-border)' }}>
        <div className="flex items-center gap-2">
          <Zap size={20} style={{ color: 'var(--brutal-orange)' }} />
          <span className="text-xl font-black tracking-tighter" style={{ color: 'var(--brutal-orange)' }}>
            CHRONOS
          </span>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className="font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
            {profile?.role || 'MEMBER'}
          </p>
          <ThemeToggle />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="mb-4">
          <p className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--brutal-muted)' }}>
            Navigation
          </p>
          <Link
            href="/dashboard"
            className={`flex items-center gap-3 px-3 py-2 font-mono text-sm font-semibold transition-colors`}
            style={{
              background: pathname === '/dashboard' ? 'var(--brutal-orange)' : 'transparent',
              color: pathname === '/dashboard' ? 'var(--brutal-btn-text)' : 'var(--brutal-text)'
            }}
          >
            <LayoutDashboard size={16} />
            Dashboard
          </Link>
        </div>

        {projects.length > 0 && (
          <div>
            <p className="font-mono text-xs uppercase tracking-widest mb-2 mt-4" style={{ color: 'var(--brutal-muted)' }}>
              Projects
            </p>
            <div className="space-y-1">
              {projects.map(project => {
                const isActive = pathname.startsWith(`/project/${project.id}`)
                return (
                  <Link
                    key={project.id}
                    href={`/project/${project.id}`}
                    className="flex items-center gap-2 px-3 py-2 font-mono text-xs transition-colors truncate hover-op"
                    style={{
                      color: isActive ? 'var(--brutal-green)' : 'var(--brutal-text)',
                      borderLeft: isActive ? '3px solid var(--brutal-green)' : '3px solid transparent',
                    }}
                  >
                    <span className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: isActive ? 'var(--brutal-green)' : 'var(--brutal-muted)' }} />
                    {project.title}
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </nav>

      {/* User footer */}
      <div className="p-4 border-t-2" style={{ borderColor: 'var(--brutal-border)', background: 'var(--brutal-card)' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 flex items-center justify-center text-xs font-black overflow-hidden"
            style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}>
            {profile?.avatar_url ? (
               <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
               profile?.full_name?.[0]?.toUpperCase() || '?'
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate" style={{ color: 'var(--brutal-text)' }}>{profile?.full_name || 'User'}</p>
            <p className="font-mono text-xs truncate" style={{ color: 'var(--brutal-muted)' }}>
              {user?.email}
            </p>
          </div>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-2 w-full px-3 py-2 font-mono text-xs neo-btn"
            style={{ background: 'transparent', color: 'var(--brutal-text)' }}
          >
            <LogOut size={14} />
            SIGN OUT
          </button>
        </form>
      </div>
    </aside>
  )
}
