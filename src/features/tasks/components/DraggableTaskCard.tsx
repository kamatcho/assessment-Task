import { useDraggable } from '@dnd-kit/core'
import type { DraggableAttributes } from '@dnd-kit/core'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import { Box, IconButton } from '@chakra-ui/react'

import type { Task } from '@/features/tasks/types'
import { TaskCard } from '@/features/tasks/components/TaskCard'

export interface DraggableTaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

// Adds dnd-kit drag behavior to a TaskCard. Only the grip icon starts a
// drag, which keeps the action buttons free of drag listeners.
export function DraggableTaskCard({ task, onEdit, onDelete }: DraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { taskId: task.id },
  })

  return (
    <Box ref={setNodeRef} position="relative" opacity={isDragging ? 0.4 : 1}>
      <DragHandle attributes={attributes} listeners={listeners} title={task.title} />
      <TaskCard task={task} onEdit={onEdit} onDelete={onDelete} />
    </Box>
  )
}

function DragHandle({
  attributes,
  listeners,
  title,
}: {
  attributes: DraggableAttributes
  listeners: SyntheticListenerMap | undefined
  title: string
}) {
  return (
    <IconButton
      aria-label={`Drag task ${title}. Press space to lift, arrow keys to move, space to drop.`}
      variant="plain"
      size="xs"
      position="absolute"
      left="-6px"
      top="50%"
      translateY="-50%"
      zIndex={1}
      color="gray.300"
      cursor="grab"
      touchAction="none"
      _hover={{ color: 'gray.500' }}
      _active={{ cursor: 'grabbing' }}
      {...attributes}
      {...listeners}
    >
      <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
        <path d="M7 3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM7 10a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM5.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM11.5 3.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM11.5 10a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM10 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
      </svg>
    </IconButton>
  )
}
