import { cn } from '@/lib/utils'

const roleColors = {
  CEO: { bg: 'var(--brutal-orange)', text: 'var(--brutal-btn-text)' },
  HR: { bg: 'var(--brutal-orange)', text: 'var(--brutal-btn-text)' },
  Manager: { bg: 'var(--brutal-yellow)', text: 'var(--brutal-btn-text)' },
  TeamLead: { bg: 'var(--brutal-green)', text: 'var(--brutal-btn-text)' },
  Developer: { bg: '#3B82F6', text: 'var(--brutal-text)' },
  Associate: { bg: '#8B5CF6', text: 'var(--brutal-text)' },
  Executive: { bg: '#EC4899', text: 'var(--brutal-text)' },
  Intern: { bg: 'var(--brutal-border)', text: 'var(--brutal-text)' },
  Temp: { bg: 'var(--brutal-card)', text: 'var(--brutal-muted)' },
}

const priorityColors = {
  low: { bg: 'var(--brutal-card)', text: 'var(--brutal-green)', border: 'var(--brutal-green)' },
  medium: { bg: 'var(--brutal-card)', text: 'var(--brutal-yellow)', border: 'var(--brutal-yellow)' },
  high: { bg: 'var(--brutal-card)', text: 'var(--brutal-orange)', border: 'var(--brutal-orange)' },
  critical: { bg: '#3A0A0A', text: '#FF0000', border: '#FF0000' },
}

export function RoleBadge({ role }) {
  const colors = roleColors[role] || { bg: 'var(--brutal-border)', text: 'var(--brutal-text)' }
  return (
    <span
      className="inline-block px-2 py-0.5 font-mono text-xs font-semibold border-2"
      style={{
        background: colors.bg,
        color: colors.text,
        borderColor: colors.text,
      }}
    >
      {role}
    </span>
  )
}

export function PriorityBadge({ priority = 'medium' }) {
  const colors = priorityColors[priority] || priorityColors.medium
  return (
    <span
      className="inline-block px-2 py-0.5 font-mono text-xs font-semibold border"
      style={{
        background: colors.bg,
        color: colors.text,
        borderColor: colors.border,
      }}
    >
      {priority.toUpperCase()}
    </span>
  )
}
