'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useBoardStore } from '@/store/boardStore'
import { useColumns, useTasks, useMoveTask } from '@/hooks/useBoardData'
import { useRealtimeBoard } from '@/hooks/useRealtimeBoard'
import { ToastContainer } from '@/components/ui/Toast'
import KanbanColumn from './KanbanColumn'
import TaskCard from './TaskCard'
import { Plus, Loader2 } from 'lucide-react'
import { useCreateColumn } from '@/hooks/useBoardData'

const queryClient = new QueryClient()

function BoardInner({ projectId }) {
  const { activeTask, setActiveTask, moveTask } = useBoardStore()
  const { data: columns = [], isLoading: colLoading } = useColumns(projectId)
  const { data: tasks = [], isLoading: taskLoading } = useTasks(projectId)
  const moveMutation = useMoveTask(projectId)
  const createColumn = useCreateColumn(projectId)
  const [addingCol, setAddingCol] = useState(false)
  const [colTitle, setColTitle] = useState('')

  useRealtimeBoard(projectId)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  function handleDragStart({ active }) {
    const task = tasks.find(t => t.id === active.id)
    setActiveTask(task || null)
  }

  function handleDragEnd({ active, over }) {
    setActiveTask(null)
    if (!over) return

    const taskId = active.id
    const newColumnId = over.id

    const task = tasks.find(t => t.id === taskId)
    if (!task || task.column_id === newColumnId) return

    const tasksInNewColumn = tasks.filter(t => t.column_id === newColumnId)
    const newPosition = tasksInNewColumn.length

    // Optimistic update in Zustand
    moveTask(taskId, newColumnId, newPosition)

    // Persist to DB
    moveMutation.mutate({ taskId, newColumnId, newPosition })
  }

  async function handleAddColumn(e) {
    e.preventDefault()
    if (!colTitle.trim()) return
    await createColumn.mutateAsync({ title: colTitle.trim(), position: columns.length })
    setColTitle('')
    setAddingCol(false)
  }

  if (colLoading || taskLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="animate-spin" size={32} style={{ color: 'var(--brutal-orange)' }} />
      </div>
    )
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 p-6 overflow-x-auto min-h-full items-start">
        {columns.map(column => {
          const columnTasks = tasks
            .filter(t => t.column_id === column.id)
            .sort((a, b) => a.position - b.position)
          return (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
              projectId={projectId}
            />
          )
        })}

        {/* Add Column */}
        {addingCol ? (
          <form
            onSubmit={handleAddColumn}
            className="flex-shrink-0 w-72"
          >
            <input
              autoFocus
              value={colTitle}
              onChange={(e) => setColTitle(e.target.value)}
              placeholder="Column title..."
              className="neo-input w-full px-3 py-2 text-sm mb-2"
              onBlur={() => { if (!colTitle.trim()) setAddingCol(false) }}
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="neo-btn flex-1 py-2 text-xs"
                style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
              >
                ADD COLUMN
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setAddingCol(true)}
            className="flex-shrink-0 w-72 flex items-center justify-center gap-2 py-4 font-mono text-sm border-2 border-dashed transition-colors"
            style={{ borderColor: 'var(--brutal-border)', color: 'var(--brutal-muted)' }}
          >
            <Plus size={16} />
            ADD COLUMN
          </button>
        )}
      </div>

      {/* Drag Overlay */}
      <DragOverlay>
        {activeTask ? (
          <div className="drag-overlay">
            <TaskCard task={activeTask} projectId={projectId} />
          </div>
        ) : null}
      </DragOverlay>

      <ToastContainer />
    </DndContext>
  )
}

export default function KanbanBoard({ projectId }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BoardInner projectId={projectId} />
    </QueryClientProvider>
  )
}
