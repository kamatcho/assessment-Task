import { HStack, Text } from '@chakra-ui/react'

import { Badge } from '@/components/ui/feedback'
import type { TaskPriority } from '@/features/tasks/types'
import { PRIORITY_META } from '@/features/tasks/utils/taskMeta'
import { formatDate, isOverdue } from '@/lib/utils'

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const meta = PRIORITY_META[priority]
  return <Badge palette={meta.palette}>{meta.label}</Badge>
}

export function DueDateLabel({
  dueDate,
  status,
}: {
  dueDate: string | null
  status: 'todo' | 'in_progress' | 'in_review' | 'done'
}) {
  if (dueDate === null) return null
  const overdue = isOverdue({ dueDate, status })
  return (
    <HStack
      as="span"
      gap="1"
      fontSize="xs"
      color={overdue ? 'red.600' : 'gray.500'}
      fontWeight={overdue ? 'medium' : 'normal'}
    >
      <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M5.75 2a.75.75 0 0 1 .75.75V4h7V2.75a.75.75 0 0 1 1.5 0V4h.25A2.75 2.75 0 0 1 18 6.75v8.5A2.75 2.75 0 0 1 15.25 18H4.75A2.75 2.75 0 0 1 2 15.25v-8.5A2.75 2.75 0 0 1 4.75 4H5V2.75A.75.75 0 0 1 5.75 2Zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75Z"
          clipRule="evenodd"
        />
      </svg>
      <Text as="span">{overdue ? `Overdue · ${formatDate(dueDate)}` : formatDate(dueDate)}</Text>
    </HStack>
  )
}
