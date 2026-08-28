import {
  DialogBackdrop,
  DialogBody,
  DialogCloseTrigger,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogPositioner,
  DialogRoot,
  DialogTitle,
} from '@chakra-ui/react'
import { useRef, type ReactNode } from 'react'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  /** `dialog` for forms, `alertdialog` for confirmations. */
  role?: 'dialog' | 'alertdialog'
  /** Chakra max-width token for the panel (e.g. 'md', 'lg'). */
  maxWidth?: string
}

// Modal built on Chakra's Dialog (Ark underneath). Focus moves in on open
// ([data-autofocus] wins), restores on close, and Escape/backdrop close it.
export function Modal({ open, onClose, title, description, children, role = 'dialog', maxWidth = 'lg' }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  return (
    <DialogRoot
      open={open}
      role={role}
      onOpenChange={({ open: nextOpen }) => {
        if (!nextOpen) onClose()
      }}
      initialFocusEl={() =>
        panelRef.current?.querySelector<HTMLElement>('[data-autofocus]') ?? panelRef.current
      }
      lazyMount
      unmountOnExit
    >
      <DialogBackdrop />
      <DialogPositioner>
        <DialogContent ref={panelRef} maxWidth={maxWidth}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
            <DialogCloseTrigger position="absolute" top="3" insetEnd="3" aria-label="Close">
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
              </svg>
            </DialogCloseTrigger>
          </DialogHeader>
          <DialogBody pb="6">{children}</DialogBody>
        </DialogContent>
      </DialogPositioner>
    </DialogRoot>
  )
}
