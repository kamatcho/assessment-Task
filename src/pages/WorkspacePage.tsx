import { useShallow } from 'zustand/react/shallow'
import { Box, Button as ChakraButton, Flex, Text } from '@chakra-ui/react'
import { lazy, Suspense, useCallback, useMemo, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/feedback'
import { BoardView } from '@/features/tasks/components/BoardView'
import { FilterBar } from '@/features/tasks/components/FilterBar'
import { ListView } from '@/features/tasks/components/ListView'
import type { Task } from '@/features/tasks/types'
import { selectFilterState, useTaskFiltersStore } from '@/features/tasks/hooks/useTaskFilters'
import { useFilterUrlSync } from '@/features/tasks/hooks/useFilterUrlSync'
import { useDeleteTask } from '@/features/tasks/hooks/useTaskMutations'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { filterTasks } from '@/features/tasks/utils/filterTasks'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'

// The form modal is code-split — it is only needed after a user action.
const TaskFormModal = lazy(() => import('@/features/tasks/components/TaskFormModal'))

type FormState = { open: false } | { open: true; task?: Task }

/** Main workspace: filters + board/list views + task CRUD entry points. */
export function WorkspacePage() {
  useFilterUrlSync()

  const { data: tasks, isPending, isError, refetch } = useTasks()
  const filters = useTaskFiltersStore(useShallow(selectFilterState))
  const view = useTaskFiltersStore((state) => state.view)
  const setView = useTaskFiltersStore((state) => state.setView)
  const clearFilters = useTaskFiltersStore((state) => state.clearFilters)

  const deleteTask = useDeleteTask()

  const [formState, setFormState] = useState<FormState>({ open: false })
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null)

  const filteredTasks = useMemo(
    () => filterTasks(tasks ?? [], filters),
    [tasks, filters],
  )

  const openCreate = useCallback(() => setFormState({ open: true }), [])
  const openEdit = useCallback((task: Task) => setFormState({ open: true, task }), [])
  const closeForm = useCallback(() => setFormState({ open: false }), [])
  const requestDelete = useCallback((task: Task) => setDeleteTarget(task), [])

  return (
    <Flex direction="column" height="full" minH="0" gap="4">
      <FilterBar />

      <Flex wrap="wrap" align="center" justify="space-between" gap="2">
        <Text fontSize="sm" color="gray.500" aria-live="polite">
          {isPending ? 'Loading tasks…' : `${filteredTasks.length} of ${tasks?.length ?? 0} tasks shown`}
        </Text>

        <Flex align="center" gap="2">
          <Box
            role="group"
            aria-label="View mode"
            display="inline-flex"
            borderRadius="lg"
            bg="gray.100"
            p="0.5"
          >
            {(['board', 'list'] as const).map((mode) => (
              <ChakraButton
                key={mode}
                aria-pressed={view === mode}
                onClick={() => setView(mode)}
                size="sm"
                variant="plain"
                textTransform="capitalize"
                bg={view === mode ? 'white' : undefined}
                color={view === mode ? 'gray.900' : 'gray.500'}
                shadow={view === mode ? 'sm' : undefined}
                _hover={view === mode ? undefined : { color: 'gray.800' }}
              >
                {mode}
              </ChakraButton>
            ))}
          </Box>
          <Button onClick={openCreate}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
            </svg>
            New task
          </Button>
        </Flex>
      </Flex>

      <Box minH="0" flex="1">
        {isPending && <BoardSkeleton />}

        {isError && (
          <Flex
            role="alert"
            direction="column"
            align="center"
            gap="3"
            borderRadius="xl"
            borderWidth="1px"
            borderColor="red.200"
            bg="red.50"
            px="6"
            py="10"
            textAlign="center"
          >
            <Text fontSize="sm" fontWeight="semibold" color="red.800">
              Could not load tasks
            </Text>
            <Text fontSize="xs" color="red.600">
              Something went wrong while fetching data. You can try again.
            </Text>
            <Button variant="secondary" onClick={() => void refetch()}>
              Retry
            </Button>
          </Flex>
        )}

        {!isPending && !isError && view === 'board' && (
          <BoardView tasks={filteredTasks} onEdit={openEdit} onDelete={requestDelete} />
        )}

        {!isPending && !isError && view === 'list' && (
          <ListView
            tasks={filteredTasks}
            filters={filters}
            onEdit={openEdit}
            onDelete={requestDelete}
            onClearFilters={clearFilters}
          />
        )}
      </Box>

      <Suspense fallback={null}>
        {formState.open && <TaskFormModal open onClose={closeForm} task={formState.task} />}
      </Suspense>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete this task?"
        message={
          deleteTarget ? `"${deleteTarget.title}" will be permanently removed. This action cannot be undone.` : ''
        }
        confirmLabel="Delete task"
        loading={deleteTask.isPending}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTask.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) })
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </Flex>
  )
}

function BoardSkeleton() {
  return (
    <Flex
      aria-hidden="true"
      data-testid="board-skeleton"
      height="full"
      gap={{ base: '3', sm: '4' }}
      overflow="hidden"
    >
      {[0, 1, 2, 3].map((column) => (
        <Flex
          key={column}
          display={{ base: column === 0 ? 'flex' : 'none', sm: 'flex' }}
          height="full"
          width="20rem"
          flexShrink={0}
          direction="column"
          gap="3"
          borderRadius="xl"
          borderWidth="1px"
          borderColor="gray.200"
          bg="gray.100"
          p="3"
        >
          <Flex align="center" gap="2">
            <Skeleton boxSize="2.5" borderRadius="full" />
            <Skeleton height="4" width="24" />
            <Skeleton ml="auto" height="4" width="8" borderRadius="full" />
          </Flex>
          {[0, 1, 2].map((card) => (
            <Skeleton key={card} height="24" width="full" borderRadius="lg" />
          ))}
        </Flex>
      ))}
    </Flex>
  )
}
