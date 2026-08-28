import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// RTL auto-cleanup only registers with vitest globals enabled; do it manually.
afterEach(() => {
  cleanup()
  window.localStorage.clear()
})

// ---- jsdom environment stubs -------------------------------------------

// @tanstack/react-virtual observes element sizes; jsdom has no layout.
class ResizeObserverStub implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub)

// Scroll APIs used by virtualizers / modal code paths.
Element.prototype.scrollTo ??= vi.fn()
Element.prototype.scrollBy ??= vi.fn()
window.matchMedia ??= vi.fn().mockReturnValue({
  matches: false,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  addListener: vi.fn(),
  removeListener: vi.fn(),
  dispatchEvent: vi.fn(),
})
