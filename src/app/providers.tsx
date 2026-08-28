import {
  ChakraProvider,
  defaultSystem,
  Stack,
  Toast,
  Toaster as ChakraToaster,
} from '@chakra-ui/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

import { toaster } from '@/components/ui/toaster'

// Provider tree. The QueryClient is created per mount so tests don't leak
// cache state between suites.
export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Data only ever changes through our own mutations (which
            // invalidate), so the list can stay "fresh" for a while.
            staleTime: 60_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider value={defaultSystem}>
        {children}
        <ChakraToaster toaster={toaster} insetInline={{ mdDown: '4' }}>
          {(toast) => (
            <Toast.Root width={{ md: 'sm' }}>
              <Toast.Indicator />
              <Stack gap="1" flex="1" maxWidth="full">
                {toast.title && <Toast.Title>{toast.title}</Toast.Title>}
                {toast.description && <Toast.Description>{toast.description}</Toast.Description>}
              </Stack>
              {toast.action && (
                <Toast.ActionTrigger onClick={toast.action.onClick}>{toast.action.label}</Toast.ActionTrigger>
              )}
              <Toast.CloseTrigger />
            </Toast.Root>
          )}
        </ChakraToaster>
      </ChakraProvider>
    </QueryClientProvider>
  )
}
