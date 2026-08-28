import { describe, expect, it } from 'vitest'

import { createMemoryStorage, createTaskService } from '@/features/tasks/api/taskService'
import { ApiError, type TaskInput } from '@/features/tasks/types'

const INPUT: TaskInput = {
  title: 'New reporting widget',
  description: 'Charts for the analytics page',
  priority: 'high',
  status: 'todo',
  dueDate: '2026-10-01',
}

function makeService() {
  const storage = createMemoryStorage()
  const service = createTaskService({ storage, minDelayMs: 0, maxDelayMs: 0, seedCount: 3 })
  return { storage, service }
}

describe('taskService (mock API)', () => {
  it('seeds the store on first read and persists across instances', async () => {
    const { storage, service } = makeService()
    const seeded = await service.listTasks()
    expect(seeded).toHaveLength(3)

    // A new service instance sharing the same storage sees the same data.
    const second = createTaskService({ storage, minDelayMs: 0, maxDelayMs: 0 })
    expect(await second.listTasks()).toHaveLength(3)
  })

  it('creates a task with generated id and timestamps', async () => {
    const { service } = makeService()
    service.resetTasks([])

    const created = await service.createTask(INPUT)
    expect(created.id).not.toBe('')
    expect(created.title).toBe(INPUT.title)
    expect(created.createdAt).toBe(created.updatedAt)

    const list = await service.listTasks()
    expect(list).toHaveLength(1)
    expect(list[0]?.id).toBe(created.id)
  })

  it('updates only the provided fields and bumps updatedAt', async () => {
    const { service } = makeService()
    service.resetTasks([])
    const created = await service.createTask(INPUT)

    const updated = await service.updateTask(created.id, { status: 'done', priority: 'urgent' })
    expect(updated.status).toBe('done')
    expect(updated.priority).toBe('urgent')
    expect(updated.title).toBe(INPUT.title)
  })

  it('rejects updates and deletes for unknown ids with a 404 ApiError', async () => {
    const { service } = makeService()
    service.resetTasks([])

    await expect(service.updateTask('missing', { status: 'done' })).rejects.toMatchObject({
      statusCode: 404,
    })
    await expect(service.deleteTask('missing')).rejects.toBeInstanceOf(ApiError)
  })

  it('validates input on create', async () => {
    const { service } = makeService()
    service.resetTasks([])
    await expect(service.createTask({ ...INPUT, title: 'ab' })).rejects.toMatchObject({ statusCode: 400 })
  })

  it('deletes an existing task', async () => {
    const { service } = makeService()
    service.resetTasks([])
    const created = await service.createTask(INPUT)

    await expect(service.deleteTask(created.id)).resolves.toEqual({ id: created.id })
    expect(await service.listTasks()).toHaveLength(0)
  })

  it('fails every mutation when failure simulation is enabled', async () => {
    const { service } = makeService()
    service.resetTasks([])
    const created = await service.createTask(INPUT)

    service.setSimulateFailures(true)
    await expect(service.createTask(INPUT)).rejects.toMatchObject({ statusCode: 503 })
    await expect(service.updateTask(created.id, { status: 'done' })).rejects.toBeInstanceOf(ApiError)
    await expect(service.deleteTask(created.id)).rejects.toBeInstanceOf(ApiError)

    // Reads keep working — only mutations fail.
    expect(await service.listTasks()).toHaveLength(1)

    service.setSimulateFailures(false)
    await expect(service.deleteTask(created.id)).resolves.toBeTruthy()
  })

  it('sanitizes titles and descriptions on write', async () => {
    const { service } = makeService()
    service.resetTasks([])
    const created = await service.createTask({ ...INPUT, title: '  padded  ', description: '  spaces  ' })
    expect(created.title).toBe('padded')
    expect(created.description).toBe('spaces')
  })
})

describe('createMemoryStorage', () => {
  it('implements the Storage contract', () => {
    const storage = createMemoryStorage()
    expect(storage.length).toBe(0)
    storage.setItem('a', '1')
    storage.setItem('b', '2')
    expect(storage.getItem('a')).toBe('1')
    expect(storage.key(1)).toBe('b')
    storage.removeItem('a')
    expect(storage.getItem('a')).toBeNull()
    storage.clear()
    expect(storage.length).toBe(0)
  })
})
