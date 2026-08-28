import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { taskKeys } from '@/features/tasks/api/queryKeys'
import { taskService } from '@/features/tasks/api/taskService'
import { useDeleteTask, useUpdateTask } from '@/features/tasks/hooks/useTaskMutations'
import type { Task } from '@/features/tasks/types'
import type { ReactNode } from 'react'

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 'task-x',
    title: 'Task X',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

let queryClient: QueryClient

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

beforeEach(() => {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  taskService.setLatency(5, 5)
  taskService.setSimulateFailures(false)
  taskService.resetTasks([
    makeTask({ id: 'a', title: 'Alpha', status: 'todo' }),
    makeTask({ id: 'b', title: 'Beta', status: 'in_progress' }),
  ])
})

describe('useUpdateTask (optimistic updates)', () => {
  it('patches the cache optimistically and keeps it when the request succeeds', async () => {
    queryClient.setQueryData(taskKeys.all, [makeTask({ id: 'a', status: 'todo' })])

    const { result } = renderHook(() => useUpdateTask(), { wrapper })

    act(() => {
      result.current.mutate({ id: 'a', patch: { status: 'done' } })
    })

    // Optimistic: cache reflects the new status before the request settles.
    await waitFor(() => {
      const cached = queryClient.getQueryData<Task[]>(taskKeys.all)
      expect(cached?.[0]?.status).toBe('done')
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    const persisted = await taskService.listTasks()
    expect(persisted.find((t) => t.id === 'a')?.status).toBe('done')
  })

  it('rolls the cache back when the mutation fails', async () => {
    queryClient.setQueryData(taskKeys.all, [makeTask({ id: 'a', status: 'todo' })])
    taskService.setSimulateFailures(true)

    const { result } = renderHook(() => useUpdateTask(), { wrapper })

    act(() => {
      result.current.mutate({ id: 'a', patch: { status: 'done' } })
    })

    await waitFor(() => expect(result.current.isError).toBe(true))

    const cached = queryClient.getQueryData<Task[]>(taskKeys.all)
    expect(cached?.[0]?.status).toBe('todo')
  })
})

describe('useDeleteTask (optimistic delete)', () => {
  it('removes the task immediately and rolls back on failure', async () => {
    const seeded = await taskService.listTasks()
    queryClient.setQueryData(taskKeys.all, seeded)
    taskService.setSimulateFailures(true)
    // Slow the mock API down so the optimistic window is observable.
    taskService.setLatency(120, 120)

    const { result } = renderHook(() => useDeleteTask(), { wrapper })

    act(() => {
      result.current.mutate('a')
    })

    // Optimistic removal first…
    await waitFor(
      () => {
        const cached = queryClient.getQueryData<Task[]>(taskKeys.all)
        expect(cached?.some((t) => t.id === 'a')).toBe(false)
      },
      { timeout: 3000 },
    )

    // …then rollback after the failed request.
    await waitFor(
      () => {
        const cached = queryClient.getQueryData<Task[]>(taskKeys.all)
        expect(cached?.some((t) => t.id === 'a')).toBe(true)
      },
      { timeout: 3000 },
    )
  })

  it('keeps the task removed when the request succeeds', async () => {
    const seeded = await taskService.listTasks()
    queryClient.setQueryData(taskKeys.all, seeded)

    const { result } = renderHook(() => useDeleteTask(), { wrapper })

    act(() => {
      result.current.mutate('a')
    })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    const persisted = await taskService.listTasks()
    expect(persisted.some((t) => t.id === 'a')).toBe(false)
  })
})
