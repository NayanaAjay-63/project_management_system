'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useBoardStore } from '@/store/boardStore'

// Fetch all columns for a project
export function useColumns(projectId) {
  return useQuery({
    queryKey: ['columns', projectId],
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('columns')
        .select('*')
        .eq('project_id', projectId)
        .order('position')
      if (error) throw error
      return data
    },
    enabled: !!projectId,
  })
}

// Fetch all tasks for a project (via column join)
export function useTasks(projectId) {
  return useQuery({
    queryKey: ['tasks', projectId],
    queryFn: async () => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          assigned_profile:profiles!tasks_assigned_to_fkey(id, full_name, role, avatar_url),
          column:columns!tasks_column_id_fkey(project_id)
        `)
        .eq('column.project_id', projectId)
        .order('position')
      if (error) throw error
      return data
    },
    enabled: !!projectId,
  })
}

// Move task mutation with optimistic update
export function useMoveTask(projectId) {
  const queryClient = useQueryClient()
  const { moveTask } = useBoardStore()

  return useMutation({
    mutationFn: async ({ taskId, newColumnId, newPosition }) => {
      const supabase = createClient()
      const { error } = await supabase
        .from('tasks')
        .update({ column_id: newColumnId, position: newPosition })
        .eq('id', taskId)
      if (error) throw error
    },
    onMutate: async ({ taskId, newColumnId, newPosition }) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['tasks', projectId] })
      const previous = queryClient.getQueryData(['tasks', projectId])
      moveTask(taskId, newColumnId, newPosition)
      return { previous }
    },
    onError: (err, variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['tasks', projectId], context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
    },
  })
}

// Create task mutation
export function useCreateTask(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (taskData) => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('tasks')
        .insert(taskData)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
    },
  })
}

// Update task mutation
export function useUpdateTask(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, ...updates }) => {
      const supabase = createClient()
      const { error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
    },
  })
}

// Delete task mutation
export function useDeleteTask(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (taskId) => {
      const supabase = createClient()
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
    },
  })
}

// Create column mutation
export function useCreateColumn(projectId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ title, position }) => {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('columns')
        .insert({ project_id: projectId, title, position })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['columns', projectId] })
    },
  })
}
