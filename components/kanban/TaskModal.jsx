'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Pencil, Trash2, User } from 'lucide-react'
import { useUpdateTask, useDeleteTask } from '@/hooks/useBoardData'
import { RoleBadge, PriorityBadge } from '@/components/ui/Badge'
import Checklist from './Checklist'
import TaskComments from './TaskComments'

export default function TaskModal({ task, projectId, onClose }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [priority, setPriority] = useState(task.priority || 'medium')

  const updateTask = useUpdateTask(projectId)
  const deleteTask = useDeleteTask(projectId)

  async function handleSave() {
    await updateTask.mutateAsync({ id: task.id, title, description, priority })
    setEditing(false)
  }

  async function handleDelete() {
    if (confirm('Delete this task?')) {
      await deleteTask.mutateAsync(task.id)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 400 }}
        className="w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
        style={{
          background: 'var(--brutal-card)',
          border: '3px solid var(--brutal-border)',
          boxShadow: '8px 8px 0px 0px var(--brutal-shadow)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            {editing ? (
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="neo-input w-full px-3 py-2 text-lg font-bold"
                autoFocus
              />
            ) : (
              <h2 className="text-xl font-black pr-4">{task.title}</h2>
            )}
          </div>
          <button onClick={onClose} className="hover:opacity-70 ml-2">
            <X size={20} />
          </button>
        </div>

        {/* Priority + Role badges */}
        <div className="flex gap-2 mb-4 flex-wrap">
          <PriorityBadge priority={priority} />
          {task.assigned_profile && (
            <RoleBadge role={task.assigned_profile.role} />
          )}
        </div>

        {/* Priority select (edit mode) */}
        {editing && (
          <div className="mb-4">
            <label className="block font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-muted)' }}>
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="neo-input w-full px-3 py-2 text-sm"
            >
              {['low', 'medium', 'high', 'critical'].map(p => (
                <option key={p} value={p}>{p.toUpperCase()}</option>
              ))}
            </select>
          </div>
        )}

        {/* Description */}
        <div className="mb-4">
          <label className="block font-mono text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--brutal-muted)' }}>
            Description
          </label>
          {editing ? (
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="neo-input w-full px-3 py-2 text-sm resize-none"
              placeholder="Task description..."
            />
          ) : (
            <p className="text-sm" style={{ color: description ? 'var(--brutal-text)' : 'var(--brutal-muted)' }}>
              {description || 'No description.'}
            </p>
          )}
        </div>

        {/* Subtasks / Checklist */}
        <Checklist task={task} projectId={projectId} />

        {/* Assignee */}
        {task.assigned_profile && (
          <div className="mb-6 flex items-center gap-2">
            {task.assigned_profile.avatar_url ? (
               <img src={task.assigned_profile.avatar_url} alt="Avatar" className="w-6 h-6 rounded-full object-cover" style={{ border: '2px solid var(--brutal-border)' }} />
            ) : (
               <User size={14} style={{ color: 'var(--brutal-muted)' }} />
            )}
            <span className="font-mono text-xs" style={{ color: 'var(--brutal-muted)' }}>
              Assigned to:
            </span>
            <span className="font-semibold text-sm">{task.assigned_profile.full_name}</span>
          </div>
        )}

        {/* Created at */}
        <p className="font-mono text-xs mb-6" style={{ color: 'var(--brutal-muted)' }}>
          Created: {new Date(task.created_at).toLocaleDateString()}
        </p>

        {/* Task Comments */}
        <TaskComments taskId={task.id} />

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          {editing ? (
            <>
              <button
                onClick={handleSave}
                disabled={updateTask.isPending}
                className="neo-btn flex-1 py-2 text-sm"
                style={{ background: 'var(--brutal-green)', color: 'var(--brutal-btn-text)' }}
              >
                {updateTask.isPending ? 'SAVING...' : '[ SAVE ]'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="neo-btn px-4 py-2 text-sm"
                style={{ background: 'transparent', color: 'var(--brutal-text)' }}
              >
                CANCEL
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setEditing(true)}
                className="neo-btn flex items-center gap-2 px-4 py-2 text-sm"
                style={{ background: 'var(--brutal-yellow)', color: 'var(--brutal-btn-text)' }}
              >
                <Pencil size={14} /> EDIT
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteTask.isPending}
                className="neo-btn flex items-center gap-2 px-4 py-2 text-sm"
                style={{ background: '#FF0000', color: 'var(--brutal-text)' }}
              >
                <Trash2 size={14} /> DELETE
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
