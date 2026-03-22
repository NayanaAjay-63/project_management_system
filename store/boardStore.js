import { create } from 'zustand'

export const useBoardStore = create((set, get) => ({
  columns: [],
  tasks: [],
  activeTask: null,

  setColumns: (columns) => set({ columns }),
  setTasks: (tasks) => set({ tasks }),
  setActiveTask: (task) => set({ activeTask: task }),

  // Optimistic task move: updates column_id locally before server confirms
  moveTask: (taskId, newColumnId, newPosition) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? { ...task, column_id: newColumnId, position: newPosition }
          : task
      ),
    }))
  },

  // Add a task locally (for optimistic insert)
  addTask: (task) => {
    set((state) => ({ tasks: [...state.tasks, task] }))
  },

  // Update a specific task field
  updateTask: (taskId, updates) => {
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId ? { ...task, ...updates } : task
      ),
    }))
  },

  // Remove a task locally
  removeTask: (taskId) => {
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== taskId) }))
  },

  // Add a column locally
  addColumn: (column) => {
    set((state) => ({ columns: [...state.columns, column] }))
  },

  // Get tasks for a specific column, sorted by position
  getTasksForColumn: (columnId) => {
    return get().tasks
      .filter((t) => t.column_id === columnId)
      .sort((a, b) => a.position - b.position)
  },
}))
