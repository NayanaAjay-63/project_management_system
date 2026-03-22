import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { ArrowLeft, Clock } from 'lucide-react'
import ParticipantManager from '@/components/admin/ParticipantManager'
import EditProjectForm from '@/components/admin/EditProjectForm'
import { RoleBadge } from '@/components/ui/Badge'
import { ToastContainer } from '@/components/ui/Toast'
import DeleteProjectButton from './DeleteProjectButton'

export const metadata = {
  title: 'Project Settings — Chronos',
}

export default async function ProjectSettingsPage({ params }) {
  const supabase = await createClient()
  const { id: projectId } = await params

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Fetch project & profile
  const [{ data: profile }, { data: project }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('projects').select('*, owner:profiles!projects_owner_id_fkey(full_name, role)').eq('id', projectId).single()
  ])

  if (!project) notFound()

  // Verify Admin Access
  const isAdmin = ['CEO', 'HR', 'Manager'].includes(profile?.role)
  const isOwner = project.owner_id === user.id

  if (!isAdmin && !isOwner) {
    redirect(`/project/${projectId}`) // Bounce non-admins back to board
  }

  // Fetch Participants
  const { data: participants } = await supabase
    .from('project_participants')
    .select('user_id, profiles!inner(full_name, role, avatar_url, updated_at)')
    .eq('project_id', projectId)
    .order('profiles(full_name)')

  async function deleteProjectAction() {
    'use server'
    const supabase = await createClient()
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    if (!currentUser) return { error: 'Not authenticated' }

    // Supabase RLS will block delete if user is not authorized, but checking here anyway
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', currentUser.id).single()
    const { data: proj } = await supabase.from('projects').select('owner_id').eq('id', projectId).single()
    
    if (['CEO', 'HR', 'Manager'].includes(prof?.role) || proj?.owner_id === currentUser.id) {
      // cascade handles deleting columns/tasks/participants
      const { error } = await supabase.from('projects').delete().eq('id', projectId)
      if (error) return { error: error.message }
    } else {
      return { error: 'You do not have permission to delete this project.' }
    }
    
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen p-8" style={{ background: '#121212' }}>
      <div className="max-w-3xl mx-auto">
        <Link 
          href={`/project/${projectId}`}
          className="flex items-center gap-2 font-mono text-sm mb-8 hover:opacity-70 w-fit"
          style={{ color: 'var(--brutal-muted)' }}
        >
          <ArrowLeft size={16} />
          BACK TO BOARD
        </Link>

        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black tracking-tight mb-2">PROJECT SETTINGS</h1>
            <p className="font-mono text-sm" style={{ color: 'var(--brutal-orange)' }}>{project.title}</p>
          </div>
          <div className="text-right">
            <p className="font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-muted)' }}>Owner</p>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">{project.owner?.full_name}</span>
              <RoleBadge role={project.owner?.role} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* System Info */}
          <div className="col-span-1 space-y-6">
            <div className="neo-card p-5 border-l-4" style={{ borderLeftColor: 'var(--brutal-green)' }}>
              <div className="flex items-center gap-2 mb-2" style={{ color: 'var(--brutal-green)' }}>
                <Clock size={16} />
                <h3 className="font-bold text-sm">SYSTEM INFO</h3>
              </div>
              <div className="space-y-3 font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
                <div>
                  <p className="uppercase mb-0.5">Created At</p>
                  <p style={{ color: 'var(--brutal-text)' }}>{new Date(project.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="uppercase mb-0.5">Project ID</p>
                  <p className="truncate" title={project.id} style={{ color: 'var(--brutal-text)' }}>{project.id.split('-')[0]}...</p>
                </div>
              </div>
            </div>

            <div className="p-4 border-2 border-dashed" style={{ borderColor: 'var(--brutal-border)' }}>
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest mb-2 text-red-500">
                Danger Zone
              </h3>
              <p className="text-xs mb-3" style={{ color: 'var(--brutal-muted)' }}>
                Deleting a project is irreversible. It will destroy all columns and tasks inside.
              </p>
              <DeleteProjectButton action={deleteProjectAction} />
            </div>
          </div>

          {/* Main Settings Area */}
          <div className="col-span-1 md:col-span-2">
            <EditProjectForm project={project} />

            <div className="neo-card p-6">
              <h2 className="text-2xl font-black mb-6">ACCESS CONTROL</h2>
              <ParticipantManager 
                projectId={projectId} 
                currentParticipants={participants || []} 
              />
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  )
}
