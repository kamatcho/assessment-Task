import type { Task } from '@/features/tasks/types'
import { PRIORITY_META } from '@/features/tasks/utils/taskMeta'

// How cards line up inside a column: urgent first, then the closest
// deadline, newest tasks as the last tiebreaker.
export function sortTasksForBoard(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const byPriority = PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight
    if (byPriority !== 0) return byPriority

    // Undated tasks sink below dated ones.
    if (a.dueDate !== b.dueDate) {
      if (a.dueDate === null) return 1
      if (b.dueDate === null) return -1
      if (a.dueDate < b.dueDate) return -1
      return 1
    }

    return b.createdAt.localeCompare(a.createdAt)
  })
}
