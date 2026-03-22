'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NewProjectPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const { data: project, error: projError } = await supabase
      .from('projects')
      .insert({ title: title.trim(), description: description.trim(), owner_id: user.id })
      .select()
      .single()

    if (projError) {
      setError(projError.message)
      setLoading(false)
      return
    }

    // Add creator as participant automatically
    await supabase.from('project_participants').insert({
      project_id: project.id,
      user_id: user.id,
    })

    // Add 3 default columns
    await supabase.from('columns').insert([
      { project_id: project.id, title: 'Backlog', position: 0 },
      { project_id: project.id, title: 'In Progress', position: 1 },
      { project_id: project.id, title: 'Done', position: 2 },
    ])

    router.push(`/project/${project.id}`)
  }

  return (
    <div className="min-h-screen p-8" style={{ background: '#121212' }}>
      <div className="max-w-lg mx-auto">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-mono text-sm mb-8 hover:opacity-70"
          style={{ color: 'var(--brutal-muted)' }}
        >
          <ArrowLeft size={16} />
          BACK TO DASHBOARD
        </Link>

        <div className="neo-card p-8">
          <h1 className="text-3xl font-black mb-6 tracking-tight">NEW PROJECT</h1>

          {error && (
            <div className="mb-4 p-3 border-2 border-red-500 font-mono text-sm text-red-400">
              ⚠ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-muted)' }}>
                Project Title *
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g. Q2 Product Launch"
                className="neo-input w-full px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-muted)' }}>
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="What is this project about?"
                className="neo-input w-full px-4 py-3 text-sm resize-none"
              />
            </div>

            <div className="p-3 border" style={{ borderColor: 'var(--brutal-border)', background: 'var(--brutal-input)' }}>
              <p className="font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
                ✓ 3 default columns will be created: <span style={{ color: 'var(--brutal-green)' }}>Backlog / In Progress / Done</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="neo-btn w-full py-3 text-sm"
              style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
            >
              {loading ? '[ CREATING... ]' : '[ CREATE PROJECT ]'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
