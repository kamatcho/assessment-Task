import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Box, Code, Heading, HStack, Stack, Text } from '@chakra-ui/react'

import { Button } from '@/components/ui/Button'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

// Catches render-time crashes so the app can show something recoverable
// instead of going blank.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Would ship this to an error tracker in a real deployment.
    console.error('Unhandled UI error:', error, info.componentStack)
  }

  private reset = (): void => {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error !== null) {
      return (
        <Box minH="100dvh" bg="gray.50" display="flex" alignItems="center" justifyContent="center" p="6">
          <Stack
            role="alert"
            bg="white"
            borderWidth="1px"
            borderColor="red.200"
            borderRadius="xl"
            boxShadow="sm"
            gap="3"
            maxWidth="md"
            p="6"
            textAlign="center"
            width="full"
          >
            <Heading size="lg">Something went wrong</Heading>
            <Text color="fg.muted" fontSize="sm">
              An unexpected error occurred while rendering this view. Your data is still there, just try again below.
            </Text>
            <Code bg="gray.50" color="red.600" fontSize="xs" p="2" textAlign="left">
              {this.state.error.message}
            </Code>
            <HStack justify="center" gap="2" pt="2">
              <Button variant="secondary" onClick={() => window.location.assign('/')}>
                Go home
              </Button>
              <Button onClick={this.reset}>Try again</Button>
            </HStack>
          </Stack>
        </Box>
      )
    }

    return this.props.children
  }
}
