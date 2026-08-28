import type { Task, TaskPriority, TaskStatus } from '@/features/tasks/types'
import { toDateInputValue } from '@/lib/utils'

// mulberry32: tiny seeded PRNG. Determinism keeps the seed data stable
// across reloads and makes tests predictable.
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SUBJECTS = [
  'Authentication service',
  'Billing pipeline',
  'Dashboard widget',
  'Onboarding flow',
  'Search indexer',
  'Notification service',
  'Mobile layout',
  'Export module',
  'Permissions model',
  'Landing page',
  'Webhook delivery',
  'Reporting engine',
]

const ACTIONS = [
  'Refactor',
  'Redesign',
  'Fix regression in',
  'Write tests for',
  'Document',
  'Optimize performance of',
  'Migrate',
  'Audit',
  'Prototype',
  'Localize',
]

const DETAILS = [
  'Split the work into reviewable chunks and coordinate with the platform team.',
  'Users reported friction here during the last round of usability interviews.',
  'Keep the public API stable; internals are free to change.',
  'Blocked until the upstream schema migration lands.',
  'Include before/after metrics in the pull request description.',
  'Check edge cases around empty states and permission errors.',
  'Align the visual treatment with the updated design tokens.',
  '',
]

const STATUSES: TaskStatus[] = ['todo', 'todo', 'todo', 'in_progress', 'in_progress', 'in_review', 'done']
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'medium', 'high', 'urgent']

function pick<T>(rand: () => number, items: readonly T[]): T {
  const index = Math.floor(rand() * items.length)
  return items[index] as T
}

export function generateSeedTasks(count = 1200, referenceDate = new Date()): Task[] {
  const rand = mulberry32(20260828)
  const tasks: Task[] = []

  for (let i = 0; i < count; i += 1) {
    const action = pick(rand, ACTIONS)
    const subject = pick(rand, SUBJECTS)
    const status = pick(rand, STATUSES)
    const priority = pick(rand, PRIORITIES)

    const dueOffset = Math.floor(rand() * 90) - 30 // -30 .. +59 days
    const dueDate = new Date(referenceDate)
    dueDate.setDate(dueDate.getDate() + dueOffset)

    const createdOffset = Math.floor(rand() * 120) + 1
    const createdAt = new Date(referenceDate)
    createdAt.setDate(createdAt.getDate() - createdOffset)
    const updatedAt = new Date(createdAt.getTime() + Math.floor(rand() * createdOffset) * 86_400_000)

    tasks.push({
      id: `seed-${String(i + 1).padStart(4, '0')}`,
      title: `${action} ${subject}`,
      description: pick(rand, DETAILS),
      priority,
      status,
      // Roughly 15% of tasks intentionally have no due date.
      dueDate: rand() < 0.85 ? toDateInputValue(dueDate) : null,
      createdAt: createdAt.toISOString(),
      updatedAt: updatedAt.toISOString(),
    })
  }

  return tasks
}
