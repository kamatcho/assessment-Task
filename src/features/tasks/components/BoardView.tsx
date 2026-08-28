import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useCallback, useMemo, useState } from 'react'
import { Flex } from '@chakra-ui/react'

import type { Task, TaskStatus } from '@/features/tasks/types'
import { TASK_STATUSES } from '@/features/tasks/types'
import { TaskCard } from '@/features/tasks/components/TaskCard'
import { TaskColumn } from '@/features/tasks/components/TaskColumn'
import { useChangeTaskStatus } from '@/features/tasks/hooks/useTaskMutations'
import { sortTasksForBoard } from '@/features/tasks/utils/sortTasks'

export interface BoardViewProps {
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

// Prefer the target under the pointer (feels right for kanban columns),
// fall back to center distance for keyboard drags.
const collisionDetection: CollisionDetection = (args) => {
  const within = pointerWithin(args)
  return within.length > 0 ? within : closestCenter(args)
}

type ColumnsByStatus = Record<TaskStatus, Task[]>

// Columns are droppables, cards are draggables, and the overlay renders
// the lifted card while a drag is in flight.
export function BoardView({ tasks, onEdit, onDelete }: BoardViewProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const { changeStatus } = useChangeTaskStatus()

  const columns = useMemo<ColumnsByStatus>(() => {
    const grouped: ColumnsByStatus = { todo: [], in_progress: [], in_review: [], done: [] }
    for (const task of tasks) grouped[task.status].push(task)
    for (const status of TASK_STATUSES) grouped[status] = sortTasksForBoard(grouped[status])
    return grouped
  }, [tasks])

  const sensors = useSensors(
    // Small distance constraint keeps plain clicks working on cards.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  )

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks.find((candidate) => candidate.id === String(event.active.id)) ?? null
      setActiveTask(task)
    },
    [tasks],
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null)
      const { active, over } = event
      if (!over) return
      const task = tasks.find((candidate) => candidate.id === String(active.id))
      const nextStatus = String(over.id) as TaskStatus
      if (!task || !TASK_STATUSES.includes(nextStatus) || task.status === nextStatus) return
      // Optimistic: the cache updates instantly and rolls back on failure.
      changeStatus(task.id, nextStatus)
    },
    [tasks, changeStatus],
  )

  const handleDragCancel = useCallback(() => setActiveTask(null), [])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <Flex
        role="region"
        aria-label="Task board"
        height="full"
        gap={{ base: '3', sm: '4' }}
        overflowX="auto"
        pb="2"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {TASK_STATUSES.map((status) => (
          <TaskColumn key={status} status={status} tasks={columns[status]} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </Flex>

      <DragOverlay dropAnimation={null}>
        {activeTask && <TaskCard task={activeTask} onEdit={onEdit} onDelete={onDelete} overlay />}
      </DragOverlay>
    </DndContext>
  )
}
