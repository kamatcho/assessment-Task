// Integration tests for the main flows: rendering the board, searching,
// creating tasks (with validation) and deleting them.
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { AppProviders } from '@/app/providers'
import { AppShell } from '@/app/AppShell'
import { taskService } from '@/features/tasks/api/taskService'
import { useTaskFiltersStore } from '@/features/tasks/hooks/useTaskFilters'
import { EMPTY_FILTERS } from '@/features/tasks/utils/filterTasks'
import type { Task } from '@/features/tasks/types'

// jsdom has no layout engine, so swap the virtualizer for one that just
// renders everything. Windowing itself is @tanstack/react-virtual's job.
vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: (options: { count: number }) => ({
    getVirtualItems: () =>
      Array.from({ length: options.count }, (_, index) => ({
        index,
        key: `virtual-${index}`,
        start: index * 40,
        end: (index + 1) * 40,
        size: 40,
        lane: 0,
      })),
    getTotalSize: () => options.count * 40,
    measureElement: () => undefined,
    scrollToIndex: () => undefined,
  }),
}))

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 't-1',
    title: 'Task',
    description: '',
    priority: 'medium',
    status: 'todo',
    dueDate: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

const SEED: Task[] = [
  makeTask({ id: 'a', title: 'Design login screen', description: 'Figma draft attached', priority: 'high' }),
  makeTask({ id: 'b', title: 'Fix payment bug', priority: 'urgent', status: 'in_progress', dueDate: '2026-08-30' }),
  makeTask({ id: 'c', title: 'Write API documentation', priority: 'low', status: 'in_review' }),
  makeTask({ id: 'd', title: 'Ship dark mode', status: 'done' }),
]

function renderApp() {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={['/']}>
        <AppShell />
      </MemoryRouter>
    </AppProviders>,
  )
}

beforeEach(() => {
  taskService.setLatency(0, 0)
  taskService.setSimulateFailures(false)
  taskService.resetTasks(SEED)
  useTaskFiltersStore.getState().hydrate(EMPTY_FILTERS, 'board')
})

describe('workspace board', () => {
  it('renders all workflow columns with their tasks', async () => {
    renderApp()

    expect(await screen.findByText('Design login screen')).toBeInTheDocument()
    expect(screen.getByText('Fix payment bug')).toBeInTheDocument()
    expect(screen.getByText('Write API documentation')).toBeInTheDocument()
    expect(screen.getByText('Ship dark mode')).toBeInTheDocument()

    for (const label of ['To Do', 'In Progress', 'In Review', 'Done']) {
      expect(screen.getByRole('heading', { name: label })).toBeInTheDocument()
    }
  })

  it('filters tasks with the debounced search box', async () => {
    renderApp()
    await screen.findByText('Design login screen')

    await userEvent.type(screen.getByTestId('task-search'), 'payment')

    await waitFor(
      () => {
        expect(screen.getByText('Fix payment bug')).toBeInTheDocument()
        expect(screen.queryByText('Ship dark mode')).not.toBeInTheDocument()
        expect(screen.queryByText('Design login screen')).not.toBeInTheDocument()
      },
      { timeout: 2500 },
    )
  })

  it('filters tasks by status chips', async () => {
    renderApp()
    await screen.findByText('Design login screen')

    await userEvent.click(screen.getByRole('button', { name: 'In Progress' }))

    await waitFor(() => {
      expect(screen.getByText('Fix payment bug')).toBeInTheDocument()
      expect(screen.queryByText('Ship dark mode')).not.toBeInTheDocument()
    })
  })

  it('creates a task through the form modal', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Design login screen')

    await user.click(screen.getByRole('button', { name: 'New task' }))

    const dialog = await screen.findByRole('dialog', { name: 'Create a new task' })
    await user.type(within(dialog).getByLabelText(/title/i), 'Automate release pipeline')
    await user.selectOptions(within(dialog).getByLabelText(/priority/i), 'urgent')
    await user.click(within(dialog).getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText('Automate release pipeline')).toBeInTheDocument()
    expect((await taskService.listTasks()).some((t) => t.title === 'Automate release pipeline')).toBe(true)
  })

  it('shows inline validation errors instead of creating an invalid task', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Design login screen')

    await user.click(screen.getByRole('button', { name: 'New task' }))
    const dialog = await screen.findByRole('dialog', { name: 'Create a new task' })

    await user.type(within(dialog).getByLabelText(/title/i), 'ab')
    await user.click(within(dialog).getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText('Title must be at least 3 characters.')).toBeInTheDocument()
    expect((await taskService.listTasks())).toHaveLength(SEED.length)
  })

  it('deletes a task after confirmation', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Write API documentation')

    await user.click(screen.getByRole('button', { name: 'Delete task Write API documentation' }))

    const dialog = await screen.findByRole('alertdialog', { name: 'Delete this task?' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete task' }))

    await waitFor(() => {
      expect(screen.queryByText('Write API documentation')).not.toBeInTheDocument()
    })
    expect((await taskService.listTasks()).some((t) => t.id === 'c')).toBe(false)
  })

  it('switches to the list view', async () => {
    const user = userEvent.setup()
    renderApp()
    await screen.findByText('Design login screen')

    await user.click(screen.getByRole('button', { name: /^list$/i }))

    expect(await screen.findByRole('list', { name: 'Task list' })).toBeInTheDocument()
    expect(screen.getByText('Design login screen')).toBeInTheDocument()
  })
})
