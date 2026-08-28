import { isTaskPriority, isTaskStatus, TASK_STATUSES } from '@/features/tasks/types'
import type { TaskPriority, TaskStatus } from '@/features/tasks/types'
import { EMPTY_FILTERS, type TaskFilterState } from '@/features/tasks/utils/filterTasks'

export type WorkspaceView = 'board' | 'list'

export const PARAM_KEYS = {
  query: 'q',
  statuses: 'status',
  priorities: 'priority',
  dueFrom: 'from',
  dueTo: 'to',
  view: 'view',
} as const

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// Pattern-valid AND a real calendar date (rejects e.g. 2026-02-30).
function isValidIsoDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false
  const parsed = new Date(`${value}T00:00:00`)
  return !Number.isNaN(parsed.getTime()) && toDateInputValue(parsed) === value
}

function toDateInputValue(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// URL <-> filters serialization. Kept apart from the store so shared links
// keep working and this can be tested without rendering anything.
export function filtersToSearchParams(filters: TaskFilterState, view: WorkspaceView): URLSearchParams {
  const params = new URLSearchParams()
  const query = filters.query.trim()
  if (query !== '') params.set(PARAM_KEYS.query, query)
  if (filters.statuses.length > 0) params.set(PARAM_KEYS.statuses, filters.statuses.join(','))
  if (filters.priorities.length > 0) params.set(PARAM_KEYS.priorities, filters.priorities.join(','))
  if (filters.dueFrom !== null) params.set(PARAM_KEYS.dueFrom, filters.dueFrom)
  if (filters.dueTo !== null) params.set(PARAM_KEYS.dueTo, filters.dueTo)
  if (view !== 'board') params.set(PARAM_KEYS.view, view)
  return params
}

export interface WorkspaceUrlState {
  filters: TaskFilterState
  view: WorkspaceView
}

export function parseSearchParams(params: URLSearchParams): WorkspaceUrlState {
  const statuses: TaskStatus[] = []
  for (const value of (params.get(PARAM_KEYS.statuses) ?? '').split(',')) {
    if (value !== '' && isTaskStatus(value) && !statuses.includes(value)) statuses.push(value)
  }

  const priorities: TaskPriority[] = []
  for (const value of (params.get(PARAM_KEYS.priorities) ?? '').split(',')) {
    if (value !== '' && isTaskPriority(value) && !priorities.includes(value)) priorities.push(value)
  }

  const dueFrom = params.get(PARAM_KEYS.dueFrom)
  const dueTo = params.get(PARAM_KEYS.dueTo)
  const viewParam = params.get(PARAM_KEYS.view)

  return {
    filters: {
      query: params.get(PARAM_KEYS.query)?.trim() ?? EMPTY_FILTERS.query,
      // Re-sort into column order so rendering stays stable.
      statuses: TASK_STATUSES.filter((status) => statuses.includes(status)),
      priorities,
      dueFrom: dueFrom !== null && isValidIsoDate(dueFrom) ? dueFrom : null,
      dueTo: dueTo !== null && isValidIsoDate(dueTo) ? dueTo : null,
    },
    view: viewParam === 'list' ? 'list' : 'board',
  }
}
