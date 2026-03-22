'use client'

import { useTransition } from 'react'
import { Loader2 } from 'lucide-react'

export default function DeleteProjectButton({ action }) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (confirm('WARNING: Are you sure you want to completely delete this project? This action cannot be undone.')) {
      startTransition(async () => {
        const res = await action()
        if (res && res.error) {
          alert('Delete failed: ' + res.error)
        }
      })
    }
  }

  return (
    <button 
      disabled={isPending}
      onClick={handleDelete}
      className="neo-btn w-full py-2 text-xs disabled:opacity-50" 
      style={{ background: 'transparent', color: '#FF0000', borderColor: '#FF0000' }}
    >
      {isPending ? <Loader2 className="mx-auto animate-spin" size={16} /> : '[ DELETE PROJECT ]'}
    </button>
  )
}
