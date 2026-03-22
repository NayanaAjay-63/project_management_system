import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/layout/Sidebar'
import { Plus, Clock, Users, Settings } from 'lucide-react'

export const metadata = {
  title: 'Dashboard — Chronos',
}

export default async function DashboardPage({ searchParams }) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch projects visible to this user (RLS handles filtering)
  const { data: projects = [] } = await supabase
    .from('projects')
    .select(`
      *,
      owner:profiles!projects_owner_id_fkey(full_name, role),
      participants:project_participants(count)
    `)
    .order('created_at', { ascending: false })

  const isAdmin = ['CEO', 'HR', 'Manager'].includes(profile?.role)
  const errorMsg = (await searchParams)?.error

  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} profile={profile} projects={projects} />

      {/* Main content */}
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black tracking-tighter">
              DASHBOARD
            </h1>
            <p className="font-mono text-sm mt-1" style={{ color: 'var(--brutal-muted)' }}>
              {projects.length} project{projects.length !== 1 ? 's' : ''} accessible
            </p>
          </div>
          {isAdmin && (
            <Link
              href="/project/new"
              className="neo-btn flex items-center gap-2 px-5 py-3 text-sm"
              style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
            >
              <Plus size={16} />
              NEW PROJECT
            </Link>
          )}
        </div>

        {/* Error notice */}
        {errorMsg === 'access_denied' && (
          <div className="mb-6 p-4 border-2 border-red-500 bg-red-900/20 font-mono text-sm text-red-400">
            ⚠ Access denied. You are not a participant of that project.
          </div>
        )}

        {/* Welcome card */}
        <div
          className="mb-8 p-6"
          style={{
            background: 'var(--brutal-card)',
            border: '3px solid var(--brutal-orange)',
            boxShadow: '6px 6px 0px 0px var(--brutal-orange)',
          }}
        >
          <p className="font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-orange)' }}>
            WELCOME BACK
          </p>
          <h2 className="text-2xl font-black">{profile?.full_name || 'Agent'}</h2>
          <p className="font-mono text-sm mt-1" style={{ color: 'var(--brutal-muted)' }}>
            Role: <span style={{ color: 'var(--brutal-green)' }}>{profile?.role}</span>
          </p>
        </div>

        {/* Projects grid */}
        {projects.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-6xl mb-4">📋</p>
            <p className="font-black text-2xl mb-2">NO PROJECTS YET</p>
            <p className="font-mono text-sm" style={{ color: 'var(--brutal-muted)' }}>
              {isAdmin ? 'Create your first project above.' : 'Ask a manager to add you to a project.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map(project => (
              <div
                key={project.id}
                className="neo-card p-5 block group relative"
              >
                <div className="flex items-start justify-between mb-3 border-b-2 pb-2" style={{ borderColor: 'transparent' }}>
                  <h3 className="font-black text-lg leading-tight group-hover:text-brutal-orange transition-colors pr-2">
                    <Link href={`/project/${project.id}`} className="after:absolute after:inset-0">
                      {project.title}
                    </Link>
                  </h3>
                  <div className="flex items-center gap-2 relative z-10">
                    {(isAdmin || project.owner_id === user.id) && (
                      <Link 
                        href={`/project/${project.id}/settings`}
                        className="p-1 hover:opacity-70 transition-opacity"
                        title="Project Settings"
                      >
                        <Settings size={16} style={{ color: 'var(--brutal-muted)' }} />
                      </Link>
                    )}
                    <span className="font-mono text-xs px-2 py-1 flex-shrink-0"
                      style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}>
                      BOARD
                    </span>
                  </div>
                </div>

                {project.description && (
                  <p className="text-sm mb-4 line-clamp-2" style={{ color: 'var(--brutal-muted)' }}>
                    {project.description}
                  </p>
                )}

                <div className="flex items-center gap-4 pt-3 border-t" style={{ borderColor: 'var(--brutal-border)' }}>
                  <div className="flex items-center gap-1">
                    <Users size={12} style={{ color: 'var(--brutal-muted)' }} />
                    <span className="font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
                      {project.participants?.[0]?.count || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} style={{ color: 'var(--brutal-muted)' }} />
                    <span className="font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
                      {new Date(project.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {project.owner && (
                    <span className="font-mono text-xs ml-auto" style={{ color: 'var(--brutal-muted)' }}>
                      by {project.owner.full_name}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
