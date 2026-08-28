import { Box, Grid, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { useMemo, type ReactNode } from 'react'

import { Skeleton } from '@/components/ui/feedback'
import { TASK_PRIORITIES, TASK_STATUSES } from '@/features/tasks/types'
import type { Task } from '@/features/tasks/types'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { PRIORITY_META, STATUS_META } from '@/features/tasks/utils/taskMeta'
import { isOverdue } from '@/lib/utils'

// Lazy-loaded route. All the numbers are derived straight from the cached
// task list, so there's no extra fetch and no extra cache key.
export default function AnalyticsPage() {
  const { data: tasks, isPending } = useTasks()

  const stats = useMemo(() => computeStats(tasks ?? []), [tasks])

  if (isPending) {
    return (
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height="24" borderRadius="xl" />
        ))}
      </SimpleGrid>
    )
  }

  return (
    <Stack gap="6">
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} gap="4">
        <StatCard label="Total tasks" value={stats.total} />
        <StatCard label="Completion" value={`${stats.completionRate}%`} accentColor="green.600" />
        <StatCard label="Overdue" value={stats.overdue} accentColor={stats.overdue > 0 ? 'red.600' : undefined} />
        <StatCard label="Due this week" value={stats.dueSoon} />
      </SimpleGrid>

      <Grid templateColumns={{ base: '1fr', lg: '1fr 1fr' }} gap="6">
        <BreakdownCard title="Tasks by status">
          {TASK_STATUSES.map((status) => (
            <BreakdownRow
              key={status}
              label={STATUS_META[status].label}
              value={stats.byStatus[status]}
              total={stats.total}
              barColor={STATUS_META[status].dotColor}
            />
          ))}
        </BreakdownCard>

        <BreakdownCard title="Tasks by priority">
          {TASK_PRIORITIES.map((priority) => (
            <BreakdownRow
              key={priority}
              label={PRIORITY_META[priority].label}
              value={stats.byPriority[priority]}
              total={stats.total}
              barColor={priorityBarColor(priority)}
            />
          ))}
        </BreakdownCard>
      </Grid>
    </Stack>
  )
}

interface TaskStats {
  total: number
  completionRate: number
  overdue: number
  dueSoon: number
  byStatus: Record<Task['status'], number>
  byPriority: Record<Task['priority'], number>
}

export function computeStats(tasks: readonly Task[]): TaskStats {
  const byStatus: TaskStats['byStatus'] = { todo: 0, in_progress: 0, in_review: 0, done: 0 }
  const byPriority: TaskStats['byPriority'] = { low: 0, medium: 0, high: 0, urgent: 0 }

  let overdue = 0
  let dueSoon = 0
  const weekAhead = new Date()
  weekAhead.setDate(weekAhead.getDate() + 7)
  const weekAheadIso = weekAhead.toISOString().slice(0, 10)
  const todayIso = new Date().toISOString().slice(0, 10)

  for (const task of tasks) {
    byStatus[task.status] += 1
    byPriority[task.priority] += 1
    if (isOverdue(task)) overdue += 1
    if (task.dueDate !== null && task.status !== 'done' && task.dueDate >= todayIso && task.dueDate <= weekAheadIso) {
      dueSoon += 1
    }
  }

  const total = tasks.length
  const completionRate = total === 0 ? 0 : Math.round((byStatus.done / total) * 100)

  return { total, completionRate, overdue, dueSoon, byStatus, byPriority }
}

function priorityBarColor(priority: Task['priority']): string {
  switch (priority) {
    case 'urgent':
      return 'red.400'
    case 'high':
      return 'orange.400'
    case 'medium':
      return 'cyan.400'
    case 'low':
      return 'gray.300'
  }
}

function StatCard({ label, value, accentColor }: { label: string; value: number | string; accentColor?: string }) {
  return (
    <Box borderRadius="xl" borderWidth="1px" borderColor="gray.200" bg="white" p="4" shadow="sm">
      <Text fontSize="xs" fontWeight="medium" textTransform="uppercase" letterSpacing="wide" color="gray.500">
        {label}
      </Text>
      <Text mt="1" fontSize="2xl" fontWeight="semibold" color={accentColor ?? 'gray.900'}>
        {value}
      </Text>
    </Box>
  )
}

function BreakdownCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box borderRadius="xl" borderWidth="1px" borderColor="gray.200" bg="white" p="5" shadow="sm">
      <Text as="h2" fontSize="sm" fontWeight="semibold" color="gray.800">
        {title}
      </Text>
      <Stack mt="4" gap="3">
        {children}
      </Stack>
    </Box>
  )
}

function BreakdownRow({
  label,
  value,
  total,
  barColor,
}: {
  label: string
  value: number
  total: number
  barColor: string
}) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100)
  return (
    <Grid templateColumns="7rem 1fr 3.5rem" alignItems="center" gap="3" fontSize="sm">
      <Text as="span" color="gray.600">
        {label}
      </Text>
      <Box height="2" overflow="hidden" borderRadius="full" bg="gray.100">
        <Box height="full" borderRadius="full" bg={barColor} width={`${percent}%`} />
      </Box>
      <Text as="span" textAlign="right" color="gray.500" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Text>
    </Grid>
  )
}
