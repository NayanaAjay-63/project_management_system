'use client'

import { useState } from 'react'
import { useDraggable } from '@dnd-kit/core'
import { motion } from 'framer-motion'
import { AnimatePresence } from 'framer-motion'
import { PriorityBadge, RoleBadge } from '@/components/ui/Badge'
import TaskModal from './TaskModal'

export default function TaskCard({ task, projectId }) {
  const [showModal, setShowModal] = useState(false)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  return (
    <>
      <motion.div
        ref={setNodeRef}
        style={{
          ...style,
          opacity: isDragging ? 0.4 : 1,
          background: 'var(--brutal-card)',
          border: '3px solid var(--brutal-border)',
          boxShadow: isDragging ? 'none' : '4px 4px 0px 0px var(--brutal-shadow)',
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
        whileHover={{ x: -2, y: -2, boxShadow: '6px 6px 0px 0px var(--brutal-shadow)' }}
        transition={{ duration: 0.1 }}
        className="p-3 select-none"
        {...listeners}
        {...attributes}
        onClick={(e) => {
          if (!isDragging) setShowModal(true)
        }}
      >
        {/* Priority strip */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className="font-semibold text-sm leading-tight flex-1">{task.title}</p>
          <PriorityBadge priority={task.priority} />
        </div>

        {task.description && (
          <p className="text-xs mb-2 line-clamp-2" style={{ color: 'var(--brutal-muted)' }}>
            {task.description}
          </p>
        )}

        {/* Assignee */}
        {task.assigned_profile && (
          <div className="flex items-center gap-2 mt-2">
            <div
              className="w-5 h-5 flex items-center justify-center text-xs font-black flex-shrink-0 overflow-hidden"
              style={{ background: 'var(--brutal-orange)', color: 'var(--brutal-btn-text)' }}
            >
              {task.assigned_profile.avatar_url ? (
                <img src={task.assigned_profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                task.assigned_profile.full_name?.[0]?.toUpperCase()
              )}
            </div>
            <div className="flex items-center gap-1 min-w-0">
              <span className="font-mono text-xs truncate" style={{ color: 'var(--brutal-muted)' }}>
                {task.assigned_profile.full_name}
              </span>
              <RoleBadge role={task.assigned_profile.role} />
            </div>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {showModal && (
          <TaskModal
            task={task}
            projectId={projectId}
            onClose={() => setShowModal(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
