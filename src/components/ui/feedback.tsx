import {
  Badge as ChakraBadge,
  EmptyState as ChakraEmptyState,
  Skeleton as ChakraSkeleton,
  type ColorPalette,
} from '@chakra-ui/react'
import type { ReactNode } from 'react'

export type { ColorPalette }

export function Badge({ palette = 'gray', children }: { palette?: ColorPalette; children: ReactNode }) {
  return (
    <ChakraBadge colorPalette={palette} variant="subtle">
      {children}
    </ChakraBadge>
  )
}

export type SkeletonProps = React.ComponentProps<typeof ChakraSkeleton>

export function Skeleton(props: SkeletonProps) {
  return <ChakraSkeleton {...props} />
}

export interface EmptyStateProps {
  title: string
  message: string
  action?: ReactNode
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <ChakraEmptyState.Root borderStyle="dashed" borderRadius="lg" py="10">
      <ChakraEmptyState.Content>
        <ChakraEmptyState.Indicator>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="40" height="40" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"
            />
          </svg>
        </ChakraEmptyState.Indicator>
        <ChakraEmptyState.Title>{title}</ChakraEmptyState.Title>
        <ChakraEmptyState.Description>{message}</ChakraEmptyState.Description>
        {action}
      </ChakraEmptyState.Content>
    </ChakraEmptyState.Root>
  )
}
