import { Box, Button, Flex, InputGroup } from '@chakra-ui/react'
import { useEffect, useState } from 'react'

import { Field, Input } from '@/components/ui/inputs'
import { TASK_PRIORITIES, TASK_STATUSES } from '@/features/tasks/types'
import { useTaskFiltersStore } from '@/features/tasks/hooks/useTaskFilters'
import { PRIORITY_META, STATUS_META } from '@/features/tasks/utils/taskMeta'
import { hasActiveFilters } from '@/features/tasks/utils/filterTasks'
import { useDebouncedValue } from '@/lib/useDebouncedValue'

const SEARCH_DEBOUNCE_MS = 300

// Search + filters. The text input debounces before hitting the store,
// and everything gets mirrored to the URL by useFilterUrlSync.
export function FilterBar() {
  const query = useTaskFiltersStore((state) => state.query)
  const statuses = useTaskFiltersStore((state) => state.statuses)
  const priorities = useTaskFiltersStore((state) => state.priorities)
  const dueFrom = useTaskFiltersStore((state) => state.dueFrom)
  const dueTo = useTaskFiltersStore((state) => state.dueTo)
  const setQuery = useTaskFiltersStore((state) => state.setQuery)
  const toggleStatus = useTaskFiltersStore((state) => state.toggleStatus)
  const togglePriority = useTaskFiltersStore((state) => state.togglePriority)
  const setDueFrom = useTaskFiltersStore((state) => state.setDueFrom)
  const setDueTo = useTaskFiltersStore((state) => state.setDueTo)
  const clearFilters = useTaskFiltersStore((state) => state.clearFilters)

  // Local echo gives instant typing feedback; the store (and URL) update
  // on the debounced value. External changes (URL hydration, clear) flow back in.
  const [inputValue, setInputValue] = useState(query)
  const debouncedValue = useDebouncedValue(inputValue, SEARCH_DEBOUNCE_MS)

  useEffect(() => {
    setQuery(debouncedValue)
  }, [debouncedValue, setQuery])

  useEffect(() => {
    setInputValue((current) => (query === debouncedValue ? current : query))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  const active = hasActiveFilters({ query, statuses, priorities, dueFrom, dueTo })

  return (
    <Flex direction="column" gap="3">
      <Flex gap="3" align={{ lg: 'center' }} direction={{ base: 'column', lg: 'row' }}>
        <Box flex="1" maxW={{ lg: '24rem' }}>
          <InputGroup
            startElement={
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                  clipRule="evenodd"
                />
              </svg>
            }
          >
            <Input
              type="search"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              placeholder="Search tasks…"
              aria-label="Search tasks by title or description"
              data-testid="task-search"
            />
          </InputGroup>
        </Box>

        <Box as="fieldset" display="flex" flexWrap="wrap" alignItems="center" gap="1.5">
          <Box as="legend" srOnly>
            Filter by status
          </Box>
          {TASK_STATUSES.map((status) => {
            const selected = statuses.includes(status)
            return (
              <Button
                key={status}
                aria-pressed={selected}
                onClick={() => toggleStatus(status)}
                size="xs"
                borderRadius="full"
                variant={selected ? 'solid' : 'outline'}
                colorPalette={selected ? 'indigo' : 'gray'}
              >
                <Box
                  as="span"
                  aria-hidden="true"
                  boxSize="1.5"
                  borderRadius="full"
                  bg={selected ? 'white' : STATUS_META[status].dotColor}
                />
                {STATUS_META[status].label}
              </Button>
            )
          })}
        </Box>

        <Box as="fieldset" display="flex" flexWrap="wrap" alignItems="center" gap="1.5">
          <Box as="legend" srOnly>
            Filter by priority
          </Box>
          {TASK_PRIORITIES.map((priority) => {
            const selected = priorities.includes(priority)
            return (
              <Button
                key={priority}
                aria-pressed={selected}
                onClick={() => togglePriority(priority)}
                size="xs"
                borderRadius="full"
                variant={selected ? 'solid' : 'outline'}
                colorPalette={selected ? 'gray' : 'gray'}
                bg={selected ? 'gray.800' : undefined}
                color={selected ? 'white' : undefined}
                _hover={selected ? { bg: 'gray.700' } : undefined}
              >
                {PRIORITY_META[priority].label}
              </Button>
            )
          })}
        </Box>
      </Flex>

      <Flex wrap="wrap" align="flex-end" gap="2">
        <Field label="Due from" htmlFor="filter-due-from">
          <Input
            id="filter-due-from"
            type="date"
            size="sm"
            width="auto"
            value={dueFrom ?? ''}
            onChange={(event) => setDueFrom(event.target.value === '' ? null : event.target.value)}
          />
        </Field>
        <Field label="to" htmlFor="filter-due-to">
          <Input
            id="filter-due-to"
            type="date"
            size="sm"
            width="auto"
            value={dueTo ?? ''}
            onChange={(event) => setDueTo(event.target.value === '' ? null : event.target.value)}
          />
        </Field>
        {active && (
          <Button
            variant="plain"
            size="xs"
            color="indigo.600"
            ml="1"
            onClick={() => {
              setInputValue('')
              clearFilters()
            }}
          >
            Clear all filters
          </Button>
        )}
      </Flex>
    </Flex>
  )
}
