import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/layout/Sidebar'
import KanbanBoard from '@/components/kanban/KanbanBoard'
import Link from 'next/link'
import { Settings } from 'lucide-react'

export async function generateMetadata({ params }) {
  const supabase = await createClient()
  const { id } = await params
  const { data: project } = await supabase
    .from('projects')
    .select('title')
    .eq('id', id)
    .single()
  return { title: project ? `${project.title} — Chronos` : 'Project — Chronos' }
}

export default async function ProjectPage({ params }) {
  const supabase = await createClient()
  const { id: projectId } = await params

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: profile }, { data: project }, { data: projects }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('projects').select('*, owner:profiles!projects_owner_id_fkey(full_name, role)').eq('id', projectId).single(),
    supabase.from('projects').select('id, title').order('created_at', { ascending: false }),
  ])

  if (!project) notFound()

  const isAdmin = ['CEO', 'HR', 'Manager'].includes(profile?.role)
  const isOwner = project.owner_id === user.id

  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} profile={profile} projects={projects || []} />

      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        {/* Top bar */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b-2 flex-shrink-0"
          style={{ background: 'var(--brutal-input)', borderColor: 'var(--brutal-border)' }}
        >
          <div>
            <h1 className="text-xl font-black tracking-tight">{project.title}</h1>
            <p className="font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
              by {project.owner?.full_name}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full animate-pulse"
                style={{ background: 'var(--brutal-green)', boxShadow: '0 0 6px var(--brutal-green)' }}
              />
              <span className="font-mono text-xs" style={{ color: 'var(--brutal-green)' }}>LIVE</span>
            </div>

            {/* Settings (admin/owner only) */}
            {(isAdmin || isOwner) && (
              <Link
                href={`/project/${projectId}/settings`}
                className="neo-btn flex items-center gap-2 px-3 py-2 text-xs"
                style={{ background: 'transparent', color: 'var(--brutal-text)' }}
              >
                <Settings size={14} />
                SETTINGS
              </Link>
            )}
          </div>
        </div>

        {/* Kanban Board */}
        <div className="flex-1 overflow-auto">
          <KanbanBoard projectId={projectId} />
        </div>
      </div>
    </div>
  )
}
