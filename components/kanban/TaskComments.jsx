'use client'

import { useState, useRef, useEffect } from 'react'
import { useTaskComments, useCreateComment } from '@/hooks/useTaskComments'
import { Send, User } from 'lucide-react'

export default function TaskComments({ taskId }) {
  const { data: comments = [], isLoading } = useTaskComments(taskId)
  const createComment = useCreateComment(taskId)
  const [content, setContent] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!content.trim() || createComment.isPending) return
    await createComment.mutateAsync(content.trim())
    setContent('')
  }

  return (
    <div className="mt-8 border-t-2 pt-6" style={{ borderColor: 'var(--brutal-border)' }}>
      <h3 className="font-mono text-xs uppercase tracking-widest mb-4" style={{ color: 'var(--brutal-muted)' }}>
        Comments & Activity
      </h3>

      <div className="flex flex-col gap-4 mb-4 max-h-48 overflow-y-auto pr-2">
        {isLoading && <p className="text-xs font-mono" style={{ color: 'var(--brutal-muted)' }}>Loading comments...</p>}
        {comments.length === 0 && !isLoading && (
          <p className="text-xs font-mono italic" style={{ color: 'var(--brutal-muted)' }}>No comments yet.</p>
        )}
        
        {comments.map(comment => (
          <div key={comment.id} className="flex gap-3">
            <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center font-black text-xs overflow-hidden"
              style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}>
              {comment.profile?.avatar_url ? (
                <img src={comment.profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                comment.profile?.full_name?.[0]?.toUpperCase() || <User size={14} />
              )}
            </div>
            <div className="flex-1 bg-black/20 p-3 rounded-none border border-transparent"
                 style={{ borderColor: 'var(--brutal-border)' }}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="font-bold text-xs" style={{ color: 'var(--brutal-text)' }}>
                  {comment.profile?.full_name || 'Unknown'}
                </span>
                <span className="font-mono" style={{ fontSize: '10px', color: 'var(--brutal-muted)' }}>
                  {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-sm" style={{ color: 'var(--brutal-text)' }}>
                {comment.content}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input 
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          className="neo-input flex-1 px-3 py-2 text-sm"
        />
        <button 
          type="submit"
          disabled={!content.trim() || createComment.isPending}
          className="neo-btn px-4 py-2 flex items-center justify-center"
          style={{ background: 'var(--brutal-green)', color: 'var(--brutal-btn-text)' }}
        >
          {createComment.isPending ? '...' : <Send size={16} />}
        </button>
      </form>
    </div>
  )
}
