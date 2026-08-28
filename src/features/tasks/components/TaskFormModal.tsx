import { zodResolver } from '@hookform/resolvers/zod'
import { Flex, Grid, Stack } from '@chakra-ui/react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/inputs'
import { Modal } from '@/components/ui/Modal'
import type { Task, TaskInput } from '@/features/tasks/types'
import { TASK_PRIORITIES, TASK_STATUSES } from '@/features/tasks/types'
import { useCreateTask, useUpdateTask } from '@/features/tasks/hooks/useTaskMutations'
import { PRIORITY_META, STATUS_META } from '@/features/tasks/utils/taskMeta'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters.')
    .max(120, 'Title must be 120 characters or fewer.'),
  description: z.string().trim().max(2000, 'Description must be 2000 characters or fewer.'),
  priority: z.enum(TASK_PRIORITIES, { error: 'Choose a priority.' }),
  status: z.enum(TASK_STATUSES, { error: 'Choose a status.' }),
  dueDate: z.union([z.literal(''), z.string().regex(DATE_PATTERN, 'Enter a valid date.')]),
})

type TaskFormValues = z.infer<typeof taskFormSchema>

export interface TaskFormModalProps {
  open: boolean
  onClose: () => void
  /** When provided the modal edits this task, otherwise it creates a new one. */
  task?: Task
}

// Create/edit form. Zod does the validation, errors show up inline next to
// their field and are announced through role="alert" + aria-describedby.
export default function TaskFormModal({ open, onClose, task }: TaskFormModalProps) {
  const createTask = useCreateTask()
  const updateTask = useUpdateTask()
  const isEditing = task !== undefined

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    values: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      priority: task?.priority ?? 'medium',
      status: task?.status ?? 'todo',
      dueDate: task?.dueDate ?? '',
    },
  })

  const submitting = createTask.isPending || updateTask.isPending

  const onSubmit = handleSubmit((values) => {
    const input: TaskInput = {
      title: values.title,
      description: values.description,
      priority: values.priority,
      status: values.status,
      dueDate: values.dueDate === '' ? null : values.dueDate,
    }
    if (isEditing) {
      updateTask.mutate(
        { id: task.id, patch: input },
        { onSuccess: () => { reset(); onClose() } },
      )
    } else {
      createTask.mutate(input, { onSuccess: () => { reset(); onClose() } })
    }
  })

  const titleError = errors.title?.message
  const descriptionError = errors.description?.message
  const priorityError = errors.priority?.message
  const statusError = errors.status?.message
  const dueDateError = errors.dueDate?.message

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit task' : 'Create a new task'}
      description={isEditing ? 'Update the details below and save.' : 'Fill in the details to add a task to the board.'}
    >
      <form onSubmit={onSubmit} noValidate>
        <Stack gap="4">
          <Field label="Title" htmlFor="task-title" required error={titleError}>
            <Input
              id="task-title"
              data-autofocus
              placeholder="e.g. Redesign the onboarding flow"
              {...register('title')}
            />
          </Field>

          <Field label="Description" htmlFor="task-description" error={descriptionError}>
            <Textarea
              id="task-description"
              rows={3}
              placeholder="Optional details, links, acceptance criteria…"
              {...register('description')}
            />
          </Field>

          <Grid templateColumns={{ base: '1fr', sm: '1fr 1fr' }} gap="4">
            <Field label="Priority" htmlFor="task-priority" required error={priorityError}>
              <Select id="task-priority" invalid={Boolean(priorityError)} {...register('priority')}>
                {TASK_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {PRIORITY_META[priority].label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Status" htmlFor="task-status" required error={statusError}>
              <Select id="task-status" invalid={Boolean(statusError)} {...register('status')}>
                {TASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_META[status].label}
                  </option>
                ))}
              </Select>
            </Field>
          </Grid>

          <Field label="Due date" htmlFor="task-due-date" error={dueDateError} hint="Leave empty if the task has no deadline.">
            <Input id="task-due-date" type="date" {...register('dueDate')} />
          </Field>

          <Flex justify="flex-end" gap="2" mt="1">
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {isEditing ? 'Save changes' : 'Create task'}
            </Button>
          </Flex>
        </Stack>
      </form>
    </Modal>
  )
}
