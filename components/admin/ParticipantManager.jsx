'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Search, UserPlus, Trash2, X } from 'lucide-react'
import { RoleBadge } from '@/components/ui/Badge'
import { useToastStore } from '@/components/ui/Toast'

export default function ParticipantManager({ projectId, currentParticipants }) {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const { addToast } = useToastStore()

  async function handleSearch(e) {
    e.preventDefault()
    if (!searchTerm.trim()) return

    setIsSearching(true)
    const supabase = createClient()
    
    // Search by name or email, excluding current participants
    const existingIds = currentParticipants.map(p => p.user_id)
    
    let query = supabase
      .from('profiles')
      .select('id, full_name, role, avatar_url')
      .ilike('full_name', `%${searchTerm.trim()}%`)
      .limit(10)

    if (existingIds.length > 0) {
      query = query.not('id', 'in', `(${existingIds.join(',')})`)
    }

    const { data, error } = await query
    if (error) console.error('Search error:', error)
    
    setSearchResults(data || [])
    setIsSearching(false)
  }

  async function handleAdd(user) {
    const supabase = createClient()
    const { error } = await supabase
      .from('project_participants')
      .insert({ project_id: projectId, user_id: user.id })

    if (error) {
      addToast({ type: 'error', title: 'Error', message: error.message })
      return
    }

    addToast({ type: 'success', title: 'Added', message: `${user.full_name} added to project.` })
    setSearchResults(results => results.filter(r => r.id !== user.id))
    router.refresh() // Refresh Server Component to get new participants
  }

  async function handleRemove(userId, name) {
    if (!confirm(`Remove ${name} from this project?`)) return

    const supabase = createClient()
    const { error } = await supabase
      .from('project_participants')
      .delete()
      .match({ project_id: projectId, user_id: userId })

    if (error) {
      addToast({ type: 'error', title: 'Error', message: error.message })
      return
    }

    addToast({ type: 'info', title: 'Removed', message: `${name} removed from project.` })
    router.refresh()
  }

  return (
    <div className="space-y-8">
      {/* Current Participants List */}
      <div>
        <h3 className="font-mono text-sm uppercase tracking-widest mb-4" style={{ color: 'var(--brutal-muted)' }}>
          Current Participants ({currentParticipants.length})
        </h3>
        
        <div className="space-y-2">
          {currentParticipants.map(p => (
            <div key={p.user_id} className="flex items-center justify-between p-3 neo-card">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center font-black" 
                  style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}>
                  {p.profiles.full_name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-sm leading-none mb-1">{p.profiles.full_name}</p>
                  <RoleBadge role={p.profiles.role} />
                </div>
              </div>
              <button
                onClick={() => handleRemove(p.user_id, p.profiles.full_name)}
                className="p-2 hover:opacity-70 transition-opacity"
                style={{ color: '#FF0000' }}
                title="Remove Participant"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {currentParticipants.length === 0 && (
            <p className="p-4 border border-dashed text-sm font-mono text-center" style={{ borderColor: 'var(--brutal-border)', color: 'var(--brutal-muted)' }}>
              No participants yet.
            </p>
          )}
        </div>
      </div>

      {/* Add New Participant */}
      <div className="pt-6 border-t" style={{ borderColor: 'var(--brutal-border)' }}>
        <h3 className="font-mono text-sm uppercase tracking-widest mb-4" style={{ color: 'var(--brutal-muted)' }}>
          Add Participant
        </h3>
        
        <form onSubmit={handleSearch} className="flex gap-2 mb-4">
          <input
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by name..."
            className="neo-input flex-1 px-3 py-2 text-sm"
          />
          <button 
            type="submit" 
            disabled={isSearching}
            className="neo-btn px-4 flex items-center gap-2"
            style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
          >
            <Search size={16} />
            {isSearching ? '...' : 'FIND'}
          </button>
        </form>

        {searchResults.length > 0 && (
          <div className="p-4 bg-black border-2 border-[var(--brutal-border)] space-y-2 relative">
            <button 
              onClick={() => setSearchResults([])}
              className="absolute top-2 right-2 p-1 hover:opacity-70"
            >
              <X size={14} style={{ color: 'var(--brutal-muted)' }} />
            </button>
            <p className="font-mono text-xs mb-3" style={{ color: 'var(--brutal-green)' }}>
              Found {searchResults.length} result(s):
            </p>
            {searchResults.map(user => (
              <div key={user.id} className="flex items-center justify-between p-2 hover:bg-[var(--brutal-card)] transition-colors border border-transparent hover:border-[var(--brutal-border)]">
                <div>
                  <p className="font-semibold text-sm">{user.full_name}</p>
                  <p className="font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>{user.role}</p>
                </div>
                <button
                  onClick={() => handleAdd(user)}
                  className="neo-btn px-3 py-1 flex items-center gap-1 text-xs"
                  style={{ background: 'var(--brutal-green)', color: 'var(--brutal-btn-text)' }}
                >
                  <UserPlus size={12} /> ADD
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
