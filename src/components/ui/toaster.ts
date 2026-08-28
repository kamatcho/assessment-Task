import { createToaster, type CreateToasterReturn } from '@chakra-ui/react'

// App-wide toast instance. Hooks call toaster.create(...), the <ChakraToaster />
// in AppProviders is what actually renders them.
export const toaster: CreateToasterReturn = createToaster({
  placement: 'bottom-end',
  overlap: true,
  gap: 16,
  pauseOnPageIdle: true,
})
