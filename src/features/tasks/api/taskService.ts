import { generateSeedTasks } from '@/features/tasks/api/seed'
import {
  ApiError,
  isTaskPriority,
  isTaskStatus,
  type Task,
  type TaskInput,
  type TaskPatch,
} from '@/features/tasks/types'

const DEFAULT_STORAGE_KEY = 'taskflow.tasks.v1'

export interface TaskServiceOptions {
  storageKey?: string
  minDelayMs?: number
  maxDelayMs?: number
  seedCount?: number
  /** Storage backend, injectable for tests. Defaults to window.localStorage. */
  storage?: Storage
}

export interface TaskService {
  listTasks(): Promise<Task[]>
  createTask(input: TaskInput): Promise<Task>
  updateTask(id: string, patch: TaskPatch): Promise<Task>
  deleteTask(id: string): Promise<{ id: string }>
  /** Swaps in a whole dataset. Used by tests and the "reset demo data" action. */
  resetTasks(tasks?: Task[]): void
  /** When on, every mutation rejects. Handy for demoing optimistic rollback. */
  setSimulateFailures(enabled: boolean): void
  getSimulateFailures(): boolean
  setLatency(minDelayMs: number, maxDelayMs: number): void
}

/** Bare-bones Storage stand-in for tests. */
export function createMemoryStorage(): Storage {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => [...map.keys()][index] ?? null,
    removeItem: (key: string) => {
      map.delete(key)
    },
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  }
}

function validateInput(input: TaskInput): void {
  if (input.title.trim().length < 3) {
    throw new ApiError('Task title must be at least 3 characters long.', 400)
  }
  if (!isTaskPriority(input.priority)) {
    throw new ApiError(`Invalid priority: ${String(input.priority)}`, 400)
  }
  if (!isTaskStatus(input.status)) {
    throw new ApiError(`Invalid status: ${String(input.status)}`, 400)
  }
}

/**
 * Fake API layer: simulated latency, validation errors, an optional failure
 * mode, and localStorage persistence. Everything above this module would work
 * unchanged against a real HTTP client, which is the point.
 */
export function createTaskService(options: TaskServiceOptions = {}): TaskService {
  const storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY
  const seedCount = options.seedCount ?? 1200
  const storage = options.storage ?? window.localStorage
  let minDelayMs = options.minDelayMs ?? 180
  let maxDelayMs = options.maxDelayMs ?? 420
  let simulateFailures = false

  function readStore(): Task[] {
    const raw = storage.getItem(storageKey)
    if (raw === null) {
      const seeded = generateSeedTasks(seedCount)
      writeStore(seeded)
      return seeded
    }
    try {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as Task[]
      return []
    } catch {
      return []
    }
  }

  function writeStore(tasks: Task[]): void {
    storage.setItem(storageKey, JSON.stringify(tasks))
  }

  function delay(): Promise<void> {
    const ms = minDelayMs + Math.random() * Math.max(0, maxDelayMs - minDelayMs)
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  function assertNotFailing(): void {
    if (simulateFailures) {
      throw new ApiError('The server rejected the request (simulated failure).', 503)
    }
  }

  return {
    async listTasks() {
      await delay()
      return readStore()
    },

    async createTask(input) {
      await delay()
      assertNotFailing()
      validateInput(input)
      const now = new Date().toISOString()
      const task: Task = {
        id: crypto.randomUUID(),
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        status: input.status,
        dueDate: input.dueDate,
        createdAt: now,
        updatedAt: now,
      }
      writeStore([task, ...readStore()])
      return task
    },

    async updateTask(id, patch) {
      await delay()
      assertNotFailing()
      const tasks = readStore()
      const index = tasks.findIndex((task) => task.id === id)
      if (index === -1) throw new ApiError('Task not found.', 404)
      const existing = tasks[index] as Task
      const next: Task = {
        ...existing,
        ...patch,
        title: patch.title !== undefined ? patch.title.trim() : existing.title,
        description: patch.description !== undefined ? patch.description.trim() : existing.description,
        updatedAt: new Date().toISOString(),
      }
      validateInput(next)
      tasks[index] = next
      writeStore(tasks)
      return next
    },

    async deleteTask(id) {
      await delay()
      assertNotFailing()
      const tasks = readStore()
      if (!tasks.some((task) => task.id === id)) {
        throw new ApiError('Task not found.', 404)
      }
      writeStore(tasks.filter((task) => task.id !== id))
      return { id }
    },

    resetTasks(tasks) {
      writeStore(tasks ?? generateSeedTasks(seedCount))
    },

    setSimulateFailures(enabled) {
      simulateFailures = enabled
    },

    getSimulateFailures() {
      return simulateFailures
    },

    setLatency(min, max) {
      minDelayMs = min
      maxDelayMs = max
    },
  }
}

// One instance for the whole app. Hooks only ever talk to this.
export const taskService = createTaskService()
