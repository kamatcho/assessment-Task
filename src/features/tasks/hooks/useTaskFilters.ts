import { create } from 'zustand'

import { TASK_PRIORITIES, TASK_STATUSES } from '@/features/tasks/types'
import type { TaskPriority, TaskStatus } from '@/features/tasks/types'
import { EMPTY_FILTERS, type TaskFilterState } from '@/features/tasks/utils/filterTasks'
import type { WorkspaceView } from '@/features/tasks/utils/filtersUrl'

interface TaskFiltersStore extends TaskFilterState {
  view: WorkspaceView
  setQuery: (query: string) => void
  toggleStatus: (status: TaskStatus) => void
  togglePriority: (priority: TaskPriority) => void
  setDueFrom: (value: string | null) => void
  setDueTo: (value: string | null) => void
  clearFilters: () => void
  setView: (view: WorkspaceView) => void
  /** Overwrites everything at once (used when hydrating from the URL). */
  hydrate: (filters: TaskFilterState, view: WorkspaceView) => void
}

// UI state only: filters + current view. Server state stays in the
// TanStack Query cache and never enters this store.
export const useTaskFiltersStore = create<TaskFiltersStore>()((set) => ({
  ...structuredClone(EMPTY_FILTERS),
  view: 'board',

  setQuery: (query) => set({ query }),

  toggleStatus: (status) =>
    set((state) => {
      const active = state.statuses.includes(status)
      const next = active ? state.statuses.filter((s) => s !== status) : [...state.statuses, status]
      // Keep canonical order.
      return { statuses: TASK_STATUSES.filter((s) => next.includes(s)) }
    }),

  togglePriority: (priority) =>
    set((state) => {
      const active = state.priorities.includes(priority)
      const next = active
        ? state.priorities.filter((p) => p !== priority)
        : [...state.priorities, priority]
      return { priorities: TASK_PRIORITIES.filter((p) => next.includes(p)) }
    }),

  setDueFrom: (dueFrom) => set({ dueFrom }),
  setDueTo: (dueTo) => set({ dueTo }),

  clearFilters: () => set(structuredClone(EMPTY_FILTERS)),

  setView: (view) => set({ view }),

  hydrate: (filters, view) => set({ ...filters, view }),
}))

/** Filter fields only, without the store actions. */
export function selectFilterState(state: TaskFiltersStore): TaskFilterState {
  return {
    query: state.query,
    statuses: state.statuses,
    priorities: state.priorities,
    dueFrom: state.dueFrom,
    dueTo: state.dueTo,
  }
}
