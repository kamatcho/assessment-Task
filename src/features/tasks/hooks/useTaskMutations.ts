import { useMutation, useQueryClient } from '@tanstack/react-query'

import { toaster } from '@/components/ui/toaster'
import { taskKeys } from '@/features/tasks/api/queryKeys'
import { taskService } from '@/features/tasks/api/taskService'
import type { Task, TaskInput, TaskPatch, TaskStatus } from '@/features/tasks/types'

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

interface MutationSnapshot {
  previousTasks: Task[] | undefined
}

export interface UpdateTaskVariables {
  id: string
  patch: TaskPatch
}

// Create isn't optimistic on purpose: the real id doesn't exist until the
// server answers.
export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: TaskInput) => taskService.createTask(input),
    onSuccess: (task) => {
      queryClient.setQueryData<Task[]>(taskKeys.all, (old) => [task, ...(old ?? [])])
      toaster.create({ title: `Task "${task.title}" created.`, type: 'success' })
    },
    onError: (error) => {
      toaster.create({ title: errorMessage(error), type: 'error' })
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })
}

// Updates (edits, drag-and-drop status changes) hit the cache right away.
// If the request fails we roll back to the snapshot taken in onMutate.
export function useUpdateTask() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: ({ id, patch }: UpdateTaskVariables) => taskService.updateTask(id, patch),
    onMutate: async ({ id, patch }): Promise<MutationSnapshot> => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all })
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.all)
      queryClient.setQueryData<Task[]>(taskKeys.all, (old) =>
        old?.map((task) =>
          task.id === id ? { ...task, ...patch, updatedAt: new Date().toISOString() } : task,
        ),
      )
      return { previousTasks }
    },
    onError: (error, variables, snapshot) => {
      if (snapshot?.previousTasks) {
        queryClient.setQueryData(taskKeys.all, snapshot.previousTasks)
      }
      toaster.create({
        title: errorMessage(error),
        type: 'error',
        action: { label: 'Retry', onClick: () => mutation.mutate(variables) },
      })
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })

  return mutation
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (id: string) => taskService.deleteTask(id),
    onMutate: async (id): Promise<MutationSnapshot> => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all })
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.all)
      queryClient.setQueryData<Task[]>(taskKeys.all, (old) => old?.filter((task) => task.id !== id))
      return { previousTasks }
    },
    onError: (error, id, snapshot) => {
      if (snapshot?.previousTasks) {
        queryClient.setQueryData(taskKeys.all, snapshot.previousTasks)
      }
      toaster.create({
        title: errorMessage(error),
        type: 'error',
        action: { label: 'Retry', onClick: () => mutation.mutate(id) },
      })
    },
    onSuccess: () => {
      toaster.create({ title: 'Task deleted.', type: 'success' })
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: taskKeys.all })
    },
  })

  return mutation
}

/** Thin wrapper shared by drag-and-drop and the quick status controls. */
export function useChangeTaskStatus() {
  const updateTask = useUpdateTask()
  return {
    isPending: updateTask.isPending,
    changeStatus: (id: string, status: TaskStatus): void => {
      updateTask.mutate({ id, patch: { status } })
    },
  }
}
