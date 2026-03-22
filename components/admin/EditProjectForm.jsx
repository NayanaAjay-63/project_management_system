'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Loader2 } from 'lucide-react'

export default function EditProjectForm({ project }) {
  const [title, setTitle] = useState(project.title || '')
  const [description, setDescription] = useState(project.description || '')
  const [isPending, setIsPending] = useState(false)
  const router = useRouter()

  async function handleSave(e) {
    e.preventDefault()
    if (!title.trim()) return
    setIsPending(true)
    
    const supabase = createClient()
    const { error } = await supabase
      .from('projects')
      .update({ title: title.trim(), description: description?.trim() || null })
      .eq('id', project.id)

    setIsPending(false)
    if (error) {
      alert('Failed to update project: ' + error.message)
    } else {
      router.refresh()
    }
  }

  return (
    <form onSubmit={handleSave} className="neo-card p-6 mb-8 border-l-4" style={{ borderLeftColor: 'var(--brutal-orange)' }}>
      <h2 className="text-xl font-black mb-4">GENERAL SETTINGS</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-muted)' }}>
            Project Title
          </label>
          <input 
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="neo-input w-full px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-muted)' }}>
            Description
          </label>
          <textarea 
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="neo-input w-full px-3 py-2 text-sm min-h-[80px]"
          />
        </div>

        <button 
          type="submit" 
          disabled={isPending || !title.trim() || (title === project.title && description === (project.description || ''))}
          className="neo-btn px-4 py-2 text-xs flex items-center justify-center disabled:opacity-50"
          style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : 'SAVE CHANGES'}
        </button>
      </div>
    </form>
  )
}
