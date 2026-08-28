import { describe, expect, it } from 'vitest'

import type { Task } from '@/features/tasks/types'
import { EMPTY_FILTERS, filterTasks, hasActiveFilters, type TaskFilterState } from '@/features/tasks/utils/filterTasks'

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: overrides.id ?? 't-1',
    title: 'Sample task',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

const TASKS: Task[] = [
  makeTask({ id: 'a', title: 'Design login screen', description: 'Figma draft', priority: 'high', status: 'todo', dueDate: '2026-09-01' }),
  makeTask({ id: 'b', title: 'Fix payment bug', description: 'Checkout crashes', priority: 'urgent', status: 'in_progress', dueDate: '2026-08-30' }),
  makeTask({ id: 'c', title: 'Write API docs', description: '', priority: 'low', status: 'in_review', dueDate: null }),
  makeTask({ id: 'd', title: 'Ship dark mode', description: 'Behind a feature flag', priority: 'medium', status: 'done', dueDate: '2026-09-15' }),
]

describe('filterTasks', () => {
  it('returns everything with empty filters', () => {
    expect(filterTasks(TASKS, EMPTY_FILTERS)).toHaveLength(4)
  })

  it('matches the query against title and description, case-insensitively', () => {
    expect(filterTasks(TASKS, { ...EMPTY_FILTERS, query: 'PAYMENT' }).map((t) => t.id)).toEqual(['b'])
    expect(filterTasks(TASKS, { ...EMPTY_FILTERS, query: 'figma' }).map((t) => t.id)).toEqual(['a'])
  })

  it('filters by multiple statuses', () => {
    const filters: TaskFilterState = { ...EMPTY_FILTERS, statuses: ['todo', 'in_review'] }
    expect(filterTasks(TASKS, filters).map((t) => t.id)).toEqual(['a', 'c'])
  })

  it('filters by multiple priorities', () => {
    const filters: TaskFilterState = { ...EMPTY_FILTERS, priorities: ['urgent', 'low'] }
    expect(filterTasks(TASKS, filters).map((t) => t.id)).toEqual(['b', 'c'])
  })

  it('applies an inclusive due-date range and excludes tasks without dates', () => {
    const filters: TaskFilterState = { ...EMPTY_FILTERS, dueFrom: '2026-09-01', dueTo: '2026-09-15' }
    expect(filterTasks(TASKS, filters).map((t) => t.id)).toEqual(['a', 'd'])
  })

  it('supports one-sided ranges', () => {
    expect(filterTasks(TASKS, { ...EMPTY_FILTERS, dueTo: '2026-08-31' }).map((t) => t.id)).toEqual(['b'])
    expect(filterTasks(TASKS, { ...EMPTY_FILTERS, dueFrom: '2026-09-02' }).map((t) => t.id)).toEqual(['d'])
  })

  it('combines all criteria with AND semantics', () => {
    const filters: TaskFilterState = {
      query: 'fix',
      statuses: ['in_progress'],
      priorities: ['urgent'],
      dueFrom: '2026-08-01',
      dueTo: '2026-08-31',
    }
    expect(filterTasks(TASKS, filters).map((t) => t.id)).toEqual(['b'])
    expect(filterTasks(TASKS, { ...filters, statuses: ['done'] })).toEqual([])
  })
})

describe('hasActiveFilters', () => {
  it('is false for the empty state and true when anything is set', () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false)
    expect(hasActiveFilters({ ...EMPTY_FILTERS, query: '  ' })).toBe(false)
    expect(hasActiveFilters({ ...EMPTY_FILTERS, query: 'x' })).toBe(true)
    expect(hasActiveFilters({ ...EMPTY_FILTERS, statuses: ['done'] })).toBe(true)
    expect(hasActiveFilters({ ...EMPTY_FILTERS, dueFrom: '2026-01-01' })).toBe(true)
  })
})
