import type { Task } from '@/features/tasks/types'

export function todayIso(): string {
  return toDateInputValue(new Date())
}

/** Formats a Date the way `<input type="date">` expects it. */
export function toDateInputValue(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Overdue = due date in the past and not done yet.
export function isOverdue(task: Pick<Task, 'dueDate' | 'status'>): boolean {
  return task.dueDate !== null && task.status !== 'done' && task.dueDate < todayIso()
}
