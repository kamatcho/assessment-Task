import { describe, expect, it } from 'vitest'

import { EMPTY_FILTERS, type TaskFilterState } from '@/features/tasks/utils/filterTasks'
import { filtersToSearchParams, parseSearchParams } from '@/features/tasks/utils/filtersUrl'

describe('filters <-> URL serialization', () => {
  it('round-trips a fully populated filter state', () => {
    const filters: TaskFilterState = {
      query: 'onboarding',
      statuses: ['todo', 'in_review'],
      priorities: ['urgent', 'low'],
      dueFrom: '2026-08-01',
      dueTo: '2026-09-30',
    }

    const params = filtersToSearchParams(filters, 'list')
    const parsed = parseSearchParams(params)

    expect(parsed.filters).toEqual(filters)
    expect(parsed.view).toBe('list')
  })

  it('omits empty criteria and defaults to the board view', () => {
    const params = filtersToSearchParams(EMPTY_FILTERS, 'board')
    expect(params.toString()).toBe('')
    expect(parseSearchParams(params)).toEqual({ filters: EMPTY_FILTERS, view: 'board' })
  })

  it('ignores invalid enum values and malformed dates from shared links', () => {
    const params = new URLSearchParams(
      'q=x&status=todo,bogus,in_progress&priority=nope,high&from=2026-13-99&to=banana&view=grid',
    )
    const parsed = parseSearchParams(params)

    expect(parsed.filters.query).toBe('x')
    expect(parsed.filters.statuses).toEqual(['todo', 'in_progress'])
    expect(parsed.filters.priorities).toEqual(['high'])
    expect(parsed.filters.dueFrom).toBeNull()
    expect(parsed.filters.dueTo).toBeNull()
    expect(parsed.view).toBe('board')
  })
})
