import { useQuery } from '@tanstack/react-query'

import { taskKeys } from '@/features/tasks/api/queryKeys'
import { taskService } from '@/features/tasks/api/taskService'

// One query owns the full task list; every view derives its own filtered
// subset from it. A single cache entry keeps the optimistic updates simple.
export function useTasks() {
  return useQuery({
    queryKey: taskKeys.all,
    queryFn: () => taskService.listTasks(),
  })
}
