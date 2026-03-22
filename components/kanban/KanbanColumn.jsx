'use client'

import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { Plus, X } from 'lucide-react'
import TaskCard from './TaskCard'
import { useCreateTask } from '@/hooks/useBoardData'
import { createClient } from '@/lib/supabase/client'

export default function KanbanColumn({ column, tasks, projectId }) {
  const [addingTask, setAddingTask] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const createTask = useCreateTask(projectId)

  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  async function handleAddTask(e) {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    await createTask.mutateAsync({
      column_id: column.id,
      title: newTaskTitle.trim(),
      position: tasks.length,
      assigned_to: user?.id || null,
    })

    setNewTaskTitle('')
    setAddingTask(false)
  }

  return (
    <div
      className="flex flex-col w-72 flex-shrink-0"
      style={{ minHeight: '200px' }}
    >
      {/* Column Header */}
      <div
        className="flex items-center justify-between px-3 py-2 mb-3 font-mono font-bold text-sm uppercase tracking-wider"
        style={{
          background: 'var(--brutal-input)',
          border: '3px solid var(--brutal-border)',
          boxShadow: '4px 4px 0px 0px var(--brutal-shadow)',
        }}
      >
        <span>{column.title}</span>
        <span
          className="text-xs px-2 py-0.5"
          style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
        >
          {tasks.length}
        </span>
      </div>

      {/* Drop Zone */}
      <div
        ref={setNodeRef}
        className="flex-1 flex flex-col gap-2 p-2 transition-all min-h-[100px]"
        style={{
          background: isOver ? 'rgba(0,255,65,0.05)' : 'rgba(255,255,255,0.02)',
          border: `2px dashed ${isOver ? 'var(--brutal-green)' : 'var(--brutal-border)'}`,
          boxShadow: isOver ? '0 0 20px rgba(0,255,65,0.2)' : 'none',
          transition: 'all 0.2s ease',
        }}
      >
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} projectId={projectId} />
        ))}

        {/* Add Task area */}
        {addingTask ? (
          <form onSubmit={handleAddTask} className="mt-1">
            <input
              autoFocus
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Task title..."
              className="neo-input w-full px-3 py-2 text-sm mb-2"
              onBlur={() => {
                if (!newTaskTitle.trim()) setAddingTask(false)
              }}
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={createTask.isPending}
                className="neo-btn flex-1 py-1.5 text-xs"
                style={{ background: 'var(--brutal-green)', color: 'var(--brutal-btn-text)' }}
              >
                ADD
              </button>
              <button
                type="button"
                onClick={() => setAddingTask(false)}
                className="neo-btn p-1.5"
                style={{ background: 'transparent', color: 'var(--brutal-text)' }}
              >
                <X size={14} />
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setAddingTask(true)}
            className="flex items-center gap-2 px-3 py-2 font-mono text-xs w-full mt-1 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--brutal-muted)', border: '2px dashed var(--brutal-border)' }}
          >
            <Plus size={14} />
            ADD TASK
          </button>
        )}
      </div>
    </div>
  )
}
