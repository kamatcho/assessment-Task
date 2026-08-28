import { useVirtualizer } from '@tanstack/react-virtual'
import { Box, Button, Flex, Grid, IconButton, Text } from '@chakra-ui/react'
import { useRef } from 'react'

import { Badge, EmptyState } from '@/components/ui/feedback'
import type { Task } from '@/features/tasks/types'
import { DueDateLabel, PriorityBadge } from '@/features/tasks/components/taskBadges'
import { STATUS_META } from '@/features/tasks/utils/taskMeta'
import { hasActiveFilters, type TaskFilterState } from '@/features/tasks/utils/filterTasks'

export interface ListViewProps {
  tasks: Task[]
  filters: TaskFilterState
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onClearFilters: () => void
}

const GRID_COLUMNS = { base: '1fr', md: 'minmax(0,2.5fr) 8rem 7rem 9rem 4.5rem' } as const

/** Flat, fully virtualized task table for scanning large datasets. */
export function ListView({ tasks, filters, onEdit, onDelete, onClearFilters }: ListViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 64,
    overscan: 12,
  })

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="No tasks match"
        message="Try adjusting your search or filters."
        action={
          hasActiveFilters(filters) ? (
            <Button variant="plain" size="sm" color="indigo.600" onClick={onClearFilters}>
              Clear all filters
            </Button>
          ) : undefined
        }
      />
    )
  }

  return (
    <Flex
      direction="column"
      height="full"
      minH="0"
      overflow="hidden"
      borderRadius="xl"
      borderWidth="1px"
      borderColor="gray.200"
      bg="white"
    >
      <Grid
        aria-hidden="true"
        display={{ base: 'none', md: 'grid' }}
        templateColumns={GRID_COLUMNS}
        alignItems="center"
        gap="3"
        borderBottomWidth="1px"
        borderColor="gray.200"
        bg="gray.50"
        px="4"
        py="2"
        fontSize="xs"
        fontWeight="semibold"
        textTransform="uppercase"
        letterSpacing="wide"
        color="gray.500"
      >
        <Text as="span">Task</Text>
        <Text as="span">Status</Text>
        <Text as="span">Priority</Text>
        <Text as="span">Due date</Text>
        <Text as="span" textAlign="right">
          Actions
        </Text>
      </Grid>

      <Box ref={scrollRef} minH="0" flex="1" overflowY="auto" role="list" aria-label="Task list">
        <Box position="relative" width="full" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map((virtualItem) => {
            const task = tasks[virtualItem.index]
            if (!task) return null
            return (
              <Grid
                key={virtualItem.key}
                data-index={virtualItem.index}
                ref={virtualizer.measureElement}
                role="listitem"
                position="absolute"
                left="0"
                top="0"
                width="full"
                templateColumns={GRID_COLUMNS}
                alignItems="center"
                gap={{ base: '1', md: '3' }}
                borderBottomWidth="1px"
                borderColor="gray.100"
                px="4"
                py="2.5"
                style={{ transform: `translateY(${virtualItem.start}px)` }}
              >
                <Box minW="0">
                  <Text fontSize="sm" fontWeight="medium" truncate>
                    {task.title}
                  </Text>
                  {task.description !== '' && (
                    <Text fontSize="xs" color="gray.500" truncate>
                      {task.description}
                    </Text>
                  )}
                </Box>
                <Box>
                  <Badge palette={STATUS_META[task.status].palette}>{STATUS_META[task.status].label}</Badge>
                </Box>
                <Box>
                  <PriorityBadge priority={task.priority} />
                </Box>
                <DueDateLabel dueDate={task.dueDate} status={task.status} />
                <Flex justify="flex-end" gap="0">
                  <IconButton
                    aria-label={`Edit task ${task.title}`}
                    variant="ghost"
                    size="xs"
                    color="gray.400"
                    _hover={{ color: 'indigo.600', bg: 'gray.100' }}
                    onClick={() => onEdit(task)}
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                      <path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65Z" />
                    </svg>
                  </IconButton>
                  <IconButton
                    aria-label={`Delete task ${task.title}`}
                    variant="ghost"
                    size="xs"
                    color="gray.400"
                    _hover={{ color: 'red.600', bg: 'red.50' }}
                    onClick={() => onDelete(task)}
                  >
                    <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4Z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </IconButton>
                </Flex>
              </Grid>
            )
          })}
        </Box>
      </Box>
    </Flex>
  )
}
