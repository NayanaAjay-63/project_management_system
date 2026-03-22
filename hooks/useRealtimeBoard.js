'use client'

import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useBoardStore } from '@/store/boardStore'
import { useToastStore } from '@/components/ui/Toast'
import { useQueryClient } from '@tanstack/react-query'

export function useRealtimeBoard(projectId) {
  const { updateTask, moveTask } = useBoardStore()
  const { addToast } = useToastStore()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!projectId) return

    const supabase = createClient()

    const channel = supabase
      .channel(`board:${projectId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'tasks',
        },
        (payload) => {
          const updated = payload.new
          // Update local Zustand store
          updateTask(updated.id, updated)
          // Invalidate query cache
          queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
          // Show toast
          addToast({
            type: 'info',
            title: 'Task Updated',
            message: `"${updated.title}" was moved.`,
            duration: 3000,
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tasks',
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
          addToast({
            type: 'success',
            title: 'New Task',
            message: `"${payload.new.title}" was added.`,
            duration: 3000,
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'tasks',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [projectId, updateTask, addToast, queryClient])
}
