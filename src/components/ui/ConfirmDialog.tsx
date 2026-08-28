import { HStack, Text } from '@chakra-ui/react'

import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmation gate for destructive actions (task deletion). */
export function ConfirmDialog({ open, title, message, confirmLabel, loading, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} role="alertdialog" maxWidth="md">
      <Text fontSize="sm" color="gray.600">
        {message}
      </Text>
      <HStack justify="flex-end" mt="5" gap="2">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading} data-autofocus>
          {confirmLabel}
        </Button>
      </HStack>
    </Modal>
  )
}
