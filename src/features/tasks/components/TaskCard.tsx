import { Box, Flex, IconButton, Text } from '@chakra-ui/react'
import { memo } from 'react'

import type { Task } from '@/features/tasks/types'
import { DueDateLabel, PriorityBadge } from '@/features/tasks/components/taskBadges'

export interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  /** Plain card body, also what the <DragOverlay> renders while dragging. */
  overlay?: boolean
}

// Dragging lives on a dedicated handle so the card's own buttons keep
// their normal keyboard behavior. The handle carries dnd-kit's ARIA
// attributes, so Space + arrows works for keyboard dragging.
export const TaskCard = memo(function TaskCard({ task, onEdit, onDelete, overlay }: TaskCardProps) {
  return (
    <Box
      as="article"
      aria-label={`${task.title}, priority ${task.priority}`}
      borderWidth="1px"
      borderColor="gray.200"
      borderRadius="lg"
      bg="white"
      p="3"
      shadow={overlay ? 'lg' : 'sm'}
      transform={overlay ? 'rotate(1.5deg)' : undefined}
      outlineWidth={overlay ? '2px' : undefined}
      outlineStyle={overlay ? 'solid' : undefined}
      outlineColor={overlay ? 'indigo.300' : undefined}
      _hover={overlay ? undefined : { shadow: 'md' }}
    >
      <Flex align="flex-start" justify="space-between" gap="2">
        <Text as="h3" fontSize="sm" fontWeight="medium" lineHeight="snug">
          {task.title}
        </Text>
        <PriorityBadge priority={task.priority} />
      </Flex>

      {task.description !== '' && (
        <Text mt="1.5" fontSize="xs" color="gray.500" lineHeight="tall" lineClamp={2}>
          {task.description}
        </Text>
      )}

      <Flex align="center" justify="space-between" gap="2" mt="2.5">
        <DueDateLabel dueDate={task.dueDate} status={task.status} />
        {!overlay && <TaskCardActions task={task} onEdit={onEdit} onDelete={onDelete} />}
      </Flex>
    </Box>
  )
})

function TaskCardActions({
  task,
  onEdit,
  onDelete,
}: {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}) {
  return (
    <Flex align="center" gap="0">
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
          <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0 0 10 3H4.75A2.75 2.75 0 0 0 2 5.75v9.5A2.75 2.75 0 0 0 4.75 18h9.5A2.75 2.75 0 0 0 17 15.25V10a.75.75 0 0 0-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5Z" />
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
            d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z"
            clipRule="evenodd"
          />
        </svg>
      </IconButton>
    </Flex>
  )
}
