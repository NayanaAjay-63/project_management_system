'use client'

import { create } from 'zustand'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react'

// Zustand toast store
export const useToastStore = create((set) => ({
  toasts: [],
  addToast: (toast) => {
    const id = Date.now()
    set((state) => ({ toasts: [...state.toasts, { id, ...toast }] }))
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) }))
    }, toast.duration || 4000)
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter(t => t.id !== id) })),
}))

const icons = {
  success: <CheckCircle size={16} style={{ color: 'var(--brutal-green)' }} />,
  error: <AlertCircle size={16} style={{ color: '#FF0000' }} />,
  info: <Info size={16} style={{ color: 'var(--brutal-orange)' }} />,
}

const borderColors = {
  success: 'var(--brutal-green)',
  error: '#FF0000',
  info: 'var(--brutal-orange)',
}

function Toast({ toast, onRemove }) {
  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      className="flex items-start gap-3 p-4 min-w-[280px] max-w-sm"
      style={{
        background: 'var(--brutal-card)',
        border: `3px solid ${borderColors[toast.type] || 'var(--brutal-border)'}`,
        boxShadow: `4px 4px 0px 0px ${borderColors[toast.type] || 'var(--brutal-border)'}`,
      }}
    >
      {icons[toast.type]}
      <div className="flex-1">
        {toast.title && (
          <p className="font-mono text-xs font-semibold uppercase tracking-wider mb-0.5">
            {toast.title}
          </p>
        )}
        <p className="text-sm" style={{ color: 'var(--brutal-text)' }}>
          {toast.message}
        </p>
      </div>
      <button onClick={onRemove} className="mt-0.5 hover:opacity-70">
        <X size={14} style={{ color: 'var(--brutal-muted)' }} />
      </button>
    </motion.div>
  )
}

export function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map(toast => (
          <Toast key={toast.id} toast={toast} onRemove={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  )
}
