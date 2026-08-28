import { Box, Flex, Text } from '@chakra-ui/react'
import { lazy, Suspense, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'

import { taskService } from '@/features/tasks/api/taskService'
import { WorkspacePage } from '@/pages/WorkspacePage'
import { Skeleton } from '@/components/ui/feedback'

// Analytics is a non-critical view: code-split and loaded on demand.
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage'))

// Header + routes. No providers in here so tests can mount it inside
// their own harness.
export function AppShell() {
  return (
    <Flex direction="column" height="100dvh" bg="gray.50" color="gray.900">
      <AppHeader />
      <Box
        as="main"
        mx="auto"
        width="full"
        maxW="8xl"
        minH="0"
        flex="1"
        display="flex"
        flexDirection="column"
        px={{ base: '4', sm: '6' }}
        py={{ base: '4', sm: '5' }}
      >
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<WorkspacePage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Box>
    </Flex>
  )
}

function NavItem({ to, end, children }: { to: string; end?: boolean; children: string }) {
  return (
    <NavLink to={to} end={end} style={{ textDecoration: 'none' }}>
      {({ isActive }) => (
        <Box
          px="3"
          py="1.5"
          borderRadius="md"
          fontSize="sm"
          fontWeight="medium"
          bg={isActive ? 'indigo.50' : undefined}
          color={isActive ? 'indigo.700' : 'gray.600'}
          _hover={isActive ? undefined : { bg: 'gray.100', color: 'gray.900' }}
          transition="colors 0.15s"
        >
          {children}
        </Box>
      )}
    </NavLink>
  )
}

function AppHeader() {
  const [failuresEnabled, setFailuresEnabled] = useState(false)

  const toggleFailures = (): void => {
    const next = !failuresEnabled
    setFailuresEnabled(next)
    taskService.setSimulateFailures(next)
  }

  return (
    <Box as="header" borderBottomWidth="1px" borderColor="gray.200" bg="white">
      <Flex
        mx="auto"
        width="full"
        maxW="8xl"
        wrap="wrap"
        align="center"
        columnGap="6"
        rowGap="2"
        px={{ base: '4', sm: '6' }}
        py="3"
      >
        <Flex align="center" gap="2.5">
          <Box
            aria-hidden="true"
            display="grid"
            placeItems="center"
            boxSize="8"
            borderRadius="lg"
            bg="indigo.600"
            color="white"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
              <path
                fillRule="evenodd"
                d="M2 4.25A2.25 2.25 0 0 1 4.25 2h11.5A2.25 2.25 0 0 1 18 4.25v11.5A2.25 2.25 0 0 1 15.75 18H4.25A2.25 2.25 0 0 1 2 15.75V4.25Zm4.03 2.28a.75.75 0 0 0-1.06 1.06l1.47 1.47-1.47 1.47a.75.75 0 1 0 1.06 1.06l1.47-1.47 1.47 1.47a.75.75 0 1 0 1.06-1.06L8.56 9.06l1.47-1.47a.75.75 0 0 0-1.06-1.06L7.5 7.97 6.03 6.53ZM11.5 8.75a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1-.75-.75Zm.75 2.75a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5h-2.5Z"
                clipRule="evenodd"
              />
            </svg>
          </Box>
          <Text fontSize="base" fontWeight="semibold" letterSpacing="tight">
            TaskFlow
          </Text>
        </Flex>

        <Box as="nav" aria-label="Primary" display="flex" alignItems="center" gap="1">
          <NavItem to="/" end>
            Workspace
          </NavItem>
          <NavItem to="/analytics">Analytics</NavItem>
        </Box>

        <Box ml="auto" display="flex" alignItems="center" gap="2">
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <Text as="span" display={{ base: 'none', sm: 'inline' }} fontSize="xs" color="gray.500">
              Simulate API failures
            </Text>
            <button
              type="button"
              role="switch"
              aria-checked={failuresEnabled}
              aria-label="Simulate API failures"
              onClick={toggleFailures}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                height: 20,
                width: 36,
                borderRadius: 9999,
                border: 'none',
                cursor: 'pointer',
                transition: 'background-color 0.15s',
                background: failuresEnabled ? 'var(--chakra-colors-red-500)' : 'var(--chakra-colors-gray-300)',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-block',
                  height: 14,
                  width: 14,
                  borderRadius: 9999,
                  background: 'white',
                  boxShadow: 'sm',
                  transition: 'transform 0.15s',
                  transform: failuresEnabled ? 'translateX(18px)' : 'translateX(3px)',
                }}
              />
            </button>
          </label>
        </Box>
      </Flex>
    </Box>
  )
}

function PageSkeleton() {
  return (
    <Flex aria-hidden="true" flex="1" direction="column" gap="4" pt="4">
      <Skeleton height="9" width="64" borderRadius="md" />
      <Skeleton height="64" flex="1" borderRadius="xl" />
    </Flex>
  )
}
