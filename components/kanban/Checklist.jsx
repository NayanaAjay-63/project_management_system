'use client'

import { useState, useEffect } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { useUpdateTask } from '@/hooks/useBoardData'

export default function Checklist({ task, projectId }) {
  const [subtasks, setSubtasks] = useState(task.subtasks || [])
  const [newItemText, setNewItemText] = useState('')
  const updateTask = useUpdateTask(projectId)

  // Sync state if task data updates via realtime
  useEffect(() => {
    setSubtasks(task.subtasks || [])
  }, [task.subtasks])

  async function saveSubtasks(newSubtasks) {
    setSubtasks(newSubtasks)
    await updateTask.mutateAsync({ id: task.id, subtasks: newSubtasks })
  }

  function handleAdd(e) {
    e.preventDefault()
    if (!newItemText.trim()) return
    const newSubtask = { id: crypto.randomUUID(), text: newItemText.trim(), completed: false }
    saveSubtasks([...subtasks, newSubtask])
    setNewItemText('')
  }

  function handleToggle(id) {
    saveSubtasks(subtasks.map(st => st.id === id ? { ...st, completed: !st.completed } : st))
  }

  function handleDelete(id) {
    saveSubtasks(subtasks.filter(st => st.id !== id))
  }

  const completedCount = subtasks.filter(st => st.completed).length
  const totalCount = subtasks.length
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <label className="block font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--brutal-muted)' }}>
          Checklist ({completedCount}/{totalCount})
        </label>
        <span className="font-mono text-xs font-bold" style={{ color: progress === 100 ? 'var(--brutal-green)' : 'var(--brutal-orange)' }}>
          {progress}%
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 mb-4" style={{ background: 'var(--brutal-dark)', border: '1px solid var(--brutal-border)' }}>
        <div 
          className="h-full transition-all duration-300"
          style={{ width: `${progress}%`, background: progress === 100 ? 'var(--brutal-green)' : 'var(--brutal-orange)' }}
        />
      </div>

      <div className="space-y-2 mb-3">
        {subtasks.map(st => (
          <div key={st.id} className="flex items-start gap-2 group">
            <button 
              onClick={() => handleToggle(st.id)}
              className="w-5 h-5 flex-shrink-0 flex items-center justify-center mt-0.5 border-2 transition-colors"
              style={{ 
                borderColor: st.completed ? 'var(--brutal-green)' : 'var(--brutal-border)',
                background: st.completed ? 'var(--brutal-green)' : 'transparent',
                color: 'var(--brutal-btn-text)'
              }}
            >
              {st.completed && <Check size={14} style={{ color: 'var(--brutal-btn-text)' }} />}
            </button>
            <span 
              className={`flex-1 text-sm ${st.completed ? 'line-through opacity-50' : ''}`}
            >
              {st.text}
            </span>
            <button 
              onClick={() => handleDelete(st.id)}
              className="opacity-0 group-hover:opacity-100 p-1 text-red-500 hover:bg-red-500/10 transition-all"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input 
          value={newItemText}
          onChange={(e) => setNewItemText(e.target.value)}
          placeholder="Add an item..."
          className="neo-input flex-1 px-3 py-1.5 text-sm"
        />
        <button 
          type="submit"
          disabled={!newItemText.trim() || updateTask.isPending}
          className="neo-btn px-3 py-1.5 flex items-center justify-center"
          style={{ background: 'var(--brutal-yellow)', color: 'var(--brutal-btn-text)' }}
        >
          <Plus size={16} />
        </button>
      </form>
    </div>
  )
}
