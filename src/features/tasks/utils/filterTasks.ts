import type { Task } from '@/features/tasks/types'

export interface TaskFilterState {
  query: string
  statuses: Task['status'][]
  priorities: Task['priority'][]
  // Both bounds are inclusive, ISO 'YYYY-MM-DD'.
  dueFrom: string | null
  dueTo: string | null
}

export const EMPTY_FILTERS: TaskFilterState = {
  query: '',
  statuses: [],
  priorities: [],
  dueFrom: null,
  dueTo: null,
}

export function hasActiveFilters(filters: TaskFilterState): boolean {
  return (
    filters.query.trim() !== '' ||
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.dueFrom !== null ||
    filters.dueTo !== null
  )
}

// Kept pure so it can be unit tested in isolation and reused by the board,
// list and analytics views alike.
export function filterTasks(tasks: readonly Task[], filters: TaskFilterState): Task[] {
  const query = filters.query.trim().toLowerCase()

  return tasks.filter((task) => {
    if (query !== '') {
      const haystack = `${task.title} ${task.description}`.toLowerCase()
      if (!haystack.includes(query)) return false
    }
    if (filters.statuses.length > 0 && !filters.statuses.includes(task.status)) return false
    if (filters.priorities.length > 0 && !filters.priorities.includes(task.priority)) return false
    if (filters.dueFrom !== null || filters.dueTo !== null) {
      // Having a date range active implies "only tasks with a due date".
      if (task.dueDate === null) return false
      if (filters.dueFrom !== null && task.dueDate < filters.dueFrom) return false
      if (filters.dueTo !== null && task.dueDate > filters.dueTo) return false
    }
    return true
  })
}
