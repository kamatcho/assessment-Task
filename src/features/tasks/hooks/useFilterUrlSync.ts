import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'

import { selectFilterState, useTaskFiltersStore } from '@/features/tasks/hooks/useTaskFilters'
import { filtersToSearchParams, parseSearchParams } from '@/features/tasks/utils/filtersUrl'

/**
 * Keeps the filter store and the URL query string in sync both ways.
 * The URL wins on first load (so shared links work), after that store
 * changes are written back with `replace` so typing in the search box
 * doesn't flood the history stack. Back/forward re-hydrates the store.
 */
export function useFilterUrlSync(): void {
  const [searchParams, setSearchParams] = useSearchParams()
  const hydratedRef = useRef(false)

  const query = useTaskFiltersStore((state) => state.query)
  const statuses = useTaskFiltersStore((state) => state.statuses)
  const priorities = useTaskFiltersStore((state) => state.priorities)
  const dueFrom = useTaskFiltersStore((state) => state.dueFrom)
  const dueTo = useTaskFiltersStore((state) => state.dueTo)
  const view = useTaskFiltersStore((state) => state.view)

  // Read the URL once on first mount.
  useEffect(() => {
    if (hydratedRef.current) return
    hydratedRef.current = true
    const { filters, view: urlView } = parseSearchParams(searchParams)
    useTaskFiltersStore.getState().hydrate(filters, urlView)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Push store changes into the URL.
  useEffect(() => {
    if (!hydratedRef.current) return
    const next = filtersToSearchParams(selectFilterState(useTaskFiltersStore.getState()), view)
    const current = filtersToSearchParams(parseSearchParams(searchParams).filters, parseSearchParams(searchParams).view)
    if (next.toString() === current.toString()) return
    setSearchParams(next, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, statuses, priorities, dueFrom, dueTo, view])

  // Back/forward buttons push the URL back into the store.
  useEffect(() => {
    const onPopState = (): void => {
      const params = new URLSearchParams(window.location.search)
      const { filters, view: urlView } = parseSearchParams(params)
      useTaskFiltersStore.getState().hydrate(filters, urlView)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
}
