'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useEffect, useRef } from 'react'

export function useTaskComments(taskId) {
  const queryClient = useQueryClient()
  const queryKey = ['comments', taskId]
  const channelRef = useRef(null)

  useEffect(() => {
    if (!taskId) return
    const supabase = createClient()
    
    // Subscribe to task_comments inserts
    channelRef.current = supabase
      .channel(`comments-${taskId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'task_comments', filter: `task_id=eq.${taskId}` },
        () => {
          queryClient.invalidateQueries({ queryKey })
        }
      )
      .subscribe()

    return () => {
      if (channelRef.current) supabase.removeChannel(channelRef.current)
    }
  }, [taskId, queryClient, queryKey])

  return useQuery({
    queryKey,
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('task_comments')
        .select(`
          *,
          profile:profiles(id, full_name, role, avatar_url)
        `)
        .eq('task_id', taskId)
        .order('created_at', { ascending: true })
        
      if (error) throw error
      return data || []
    },
    enabled: !!taskId
  })
}

export function useCreateComment(taskId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (content) => {
      const resp = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: taskId, content })
      })
      if (!resp.ok) {
        const err = await resp.json()
        throw new Error(err.error || 'Failed to post comment')
      }
      return resp.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', taskId] })
    }
  })
}
