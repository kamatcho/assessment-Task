import { useDroppable } from '@dnd-kit/core'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Box, Center, Flex, Text } from '@chakra-ui/react'
import { useRef } from 'react'

import type { Task, TaskStatus } from '@/features/tasks/types'
import { DraggableTaskCard } from '@/features/tasks/components/DraggableTaskCard'
import { STATUS_META } from '@/features/tasks/utils/taskMeta'

export interface TaskColumnProps {
  status: TaskStatus
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

// One workflow column. The whole body accepts drops, and the card list is
// windowed so columns with hundreds of tasks still scroll smoothly.
export function TaskColumn({ status, tasks, onEdit, onDelete }: TaskColumnProps) {
  const meta = STATUS_META[status]
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const scrollRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 118,
    overscan: 6,
    paddingStart: 4,
    paddingEnd: 4,
  })

  return (
    <Box
      as="section"
      aria-label={`${meta.label} column, ${tasks.length} tasks`}
      display="flex"
      flexDirection="column"
      height="full"
      width={{ base: '85vw', sm: '20rem' }}
      flexShrink={0}
      style={{ scrollSnapAlign: 'center' }}
      borderRadius="xl"
      borderWidth="1px"
      borderColor={isOver ? 'indigo.400' : 'gray.200'}
      bg={isOver ? 'indigo.50' : 'gray.100'}
      outlineWidth={isOver ? '2px' : undefined}
      outlineStyle={isOver ? 'solid' : undefined}
      outlineColor={isOver ? 'indigo.300' : undefined}
      transition="colors 0.15s"
    >
      <Flex as="header" align="center" gap="2" px="3" pt="3" pb="2">
        <Box aria-hidden="true" boxSize="2.5" borderRadius="full" bg={meta.dotColor} />
        <Text as="h2" fontSize="sm" fontWeight="semibold" color="gray.800">
          {meta.label}
        </Text>
        <Text
          as="span"
          ml="auto"
          borderRadius="full"
          bg="white"
          px="2"
          py="0.5"
          fontSize="xs"
          fontWeight="medium"
          color="gray.500"
          borderWidth="1px"
          borderColor="gray.200"
        >
          {tasks.length}
        </Text>
      </Flex>

      <Box ref={setNodeRef} minH="0" flex="1">
        {tasks.length === 0 ? (
          <Center height="full" minH="24" p="3">
            <Text
              fontSize="xs"
              color="gray.400"
              textAlign="center"
              borderWidth="1px"
              borderStyle="dashed"
              borderColor="gray.300"
              borderRadius="lg"
              px="4"
              py="6"
              width="full"
            >
              {isOver ? 'Drop it here' : 'No tasks. Drag a card here or create one.'}
            </Text>
          </Center>
        ) : (
          <Box
            ref={scrollRef}
            height="full"
            overflowY="auto"
            overscrollBehavior="contain"
            px="2"
            pb="2"
          >
            <Box position="relative" width="full" style={{ height: virtualizer.getTotalSize() }}>
              {virtualizer.getVirtualItems().map((virtualItem) => {
                const task = tasks[virtualItem.index]
                if (!task) return null
                return (
                  <Box
                    key={virtualItem.key}
                    data-index={virtualItem.index}
                    ref={virtualizer.measureElement}
                    position="absolute"
                    left="0"
                    top="0"
                    width="full"
                    pb="2"
                    style={{ transform: `translateY(${virtualItem.start}px)` }}
                  >
                    <DraggableTaskCard task={task} onEdit={onEdit} onDelete={onDelete} />
                  </Box>
                )
              })}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  )
}
