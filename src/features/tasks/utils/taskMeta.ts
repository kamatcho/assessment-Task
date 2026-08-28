import type { ColorPalette } from '@/components/ui/feedback'
import type { TaskPriority, TaskStatus } from '@/features/tasks/types'

/** Display metadata kept outside components so styling stays consistent. */

export const STATUS_META: Record<TaskStatus, { label: string; dotColor: string; palette: ColorPalette }> = {
  todo: { label: 'To Do', dotColor: 'gray.400', palette: 'gray' },
  in_progress: { label: 'In Progress', dotColor: 'blue.500', palette: 'blue' },
  in_review: { label: 'In Review', dotColor: 'purple.500', palette: 'purple' },
  done: { label: 'Done', dotColor: 'green.500', palette: 'green' },
}

export const PRIORITY_META: Record<TaskPriority, { label: string; palette: ColorPalette; weight: number }> = {
  urgent: { label: 'Urgent', palette: 'red', weight: 4 },
  high: { label: 'High', palette: 'orange', weight: 3 },
  medium: { label: 'Medium', palette: 'cyan', weight: 2 },
  low: { label: 'Low', palette: 'gray', weight: 1 },
}
