import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/layout/Sidebar'
import AvatarUpload from '@/components/profile/AvatarUpload'

export const metadata = {
  title: 'Profile Settings — Chronos',
}

export default async function ProfilePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  // Fetch profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch projects (needed for Sidebar)
  const { data: projects = [] } = await supabase
    .from('projects')
    .select(`
      *,
      owner:profiles!projects_owner_id_fkey(full_name, role),
      participants:project_participants(count)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} profile={profile} projects={projects} />

      {/* Main content */}
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-black tracking-tighter">
              USER SETTINGS
            </h1>
            <p className="font-mono text-sm mt-1" style={{ color: 'var(--brutal-muted)' }}>
              Manage your profile details and preferences
            </p>
          </div>
        </div>

        {/* Profile Settings Section */}
        <div className="flex flex-col gap-8">
          <AvatarUpload userId={user.id} currentAvatarUrl={profile?.avatar_url} />
          
          <div className="neo-card p-6 max-w-md w-full">
            <h2 className="text-xl font-black mb-4" style={{ color: 'var(--brutal-text)' }}>ACCOUNT INFO</h2>
            <div className="space-y-4">
              <div>
                <label className="block font-mono text-xs mb-1" style={{ color: 'var(--brutal-muted)' }}>FULL NAME</label>
                <div className="neo-input p-3 font-semibold">{profile?.full_name}</div>
              </div>
              <div>
                <label className="block font-mono text-xs mb-1" style={{ color: 'var(--brutal-muted)' }}>ROLE</label>
                <div className="neo-input p-3 font-semibold font-mono" style={{ color: 'var(--brutal-green)' }}>{profile?.role}</div>
              </div>
              <div>
                <label className="block font-mono text-xs mb-1" style={{ color: 'var(--brutal-muted)' }}>EMAIL</label>
                <div className="neo-input p-3 font-mono">{user.email}</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
