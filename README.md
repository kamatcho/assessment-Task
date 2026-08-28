# TaskFlow — Interactive Task & Workflow Workspace

A kanban-style workspace for tracking tasks through a workflow (To Do → In Progress → In Review → Done), with filtering, search, drag-and-drop between columns and a small analytics view. Stack: React 19, strict TypeScript, TanStack Query, Zustand, dnd-kit, Chakra UI v3.

There's no real backend. The app talks to a mock API module that fakes latency, validation errors and an optional failure mode, while persisting everything to `localStorage`. If you want to point it at a real service later, only that one module needs to change.

## Quick start

Requires Node 20+ (I developed on 22) and npm 10+. No environment variables, nothing to configure:

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build
npm run preview      # serve the production build
npm run test         # Vitest, single run
npm run lint
```

A few things worth trying once it's running:

- The mock API seeds around **1,200 tasks** on first load. Both the board columns and the list view are virtualized, so poke around and see how it handles the volume.
- The **"Simulate API failures"** toggle in the header makes every mutation fail. Drag a card between columns with it enabled and you'll watch the optimistic move roll back, with an error toast that offers a Retry action.
- Filter by something, then copy the URL. Search, status/priority filters, the date range and the current view are all encoded in the query string, so the link is shareable.

## Architecture notes

### Layout

The project is organized by feature rather than by type:

```
src/
├── app/                    # providers, shell, error boundary
├── components/ui/          # small domain-free UI pieces on top of Chakra
├── features/tasks/
│   ├── api/                # the mock service, seed data, query keys
│   ├── hooks/              # data hooks, filter store, URL sync
│   ├── utils/              # pure logic: filtering, sorting, URL parsing
│   └── components/         # board, columns, cards, list, form, filters
├── pages/                  # Workspace + Analytics routes
├── lib/                    # tiny shared helpers (dates, debounce)
└── test/                   # vitest setup
```

The business rules live in pure functions (`filterTasks`, `sortTasksForBoard`, `filtersToSearchParams`, …) and in the service layer. Components mostly just orchestrate, which is what keeps the tests easy to write.

### Why these libraries

- **TanStack Query** for server state. Caching and dedupe come for free, but mainly I wanted its optimistic update story: patch the cache in `onMutate`, roll back in `onError`, refetch on settle. That's exactly the flow the assessment asks for.
- **Zustand** for the filters and view mode. That's UI state, not server state, and keeping it out of the query cache keeps both simpler. Selector subscriptions avoid re-rendering the whole tree on every keystroke.
- **dnd-kit** for drag-and-drop. It's headless, plays nicely with virtualized lists (columns are droppables, cards are draggables) and ships a keyboard sensor, so dragging works with Space + arrow keys.
- **@tanstack/react-virtual** for windowing. I reuse the same virtualizer in the board columns and in the list view, and it's what keeps 1,000+ tasks smooth.
- **React Hook Form + Zod** for the task form. Uncontrolled inputs keep re-renders down and the Zod schema is the single place validation rules live (same rules the mock API enforces, minus duplication by hand).
- **Chakra UI v3** for the component layer. Dialog focus management, form field ARIA wiring and the toast system all come from it, which is a lot of fiddly accessibility code I didn't have to write myself.
- **react-router-dom** mostly for `useSearchParams`, which powers the two-way filter↔URL sync.

### Server vs. client state

The task list exists in exactly one place: the TanStack Query cache, under one key (`['tasks']`). Every mutation patches or invalidates that single entry, which is what makes the optimistic updates easy to reason about.

Everything else (search text, filter chips, date range, board vs. list) lives in the Zustand store and is mirrored to the URL. On page load the URL wins, so deep links work; after that, store changes are written back with `replace` so typing doesn't spam the history stack. Back/forward re-hydrates the store.

## Trade-offs I made

Given the time box, a few deliberate shortcuts:

1. **Hand-written mock API instead of MSW.** A service module with injectable storage was faster to build and simpler to test than request interception. The downside is that HTTP semantics are only approximated (`ApiError.statusCode`).
2. **Filtering happens client-side** over one fully-loaded list. Fine for a local mock store, and it keeps optimistic updates trivial with a single cache entry. Against a real backend I'd move filtering and pagination server-side and encode the params in the query key.
3. **No intra-column ordering.** Drag-and-drop moves tasks between columns, but there's no manual sort within a column. That would need a `position` field and `@dnd-kit/sortable`, which felt out of scope for the requirements.
4. **No E2E tests.** I leaned on RTL integration tests for the important flows instead. DnD itself is hard to exercise in jsdom (no pointer/layout geometry), so that part gets manual browser testing.
5. **Dialogs and toasts come from Chakra** rather than being hand-rolled — less code to maintain and the accessibility details are handled by the library.
6. **No i18n, dark mode or storage migrations.** Out of scope here.

## Where I'd take it next

In rough priority order:

1. Real backend adapter in place of the mock service, with server-side filtering/pagination.
2. Within-column ordering with `@dnd-kit/sortable` and a fractional `position` field.
3. Offline support: queue mutations while disconnected and replay them.
4. Playwright for the flows jsdom can't cover (real dragging, keyboard-only operation, share-link round-trips), plus axe checks in CI.
5. Undo/redo for destructive actions.
6. Bundle-size budget in CI; the bundle is already a bit chunky and wants route-level splitting beyond the analytics page.

## Tests

| Suite | Covers |
| --- | --- |
| `utils/filterTasks.test.ts` | search, multi-status/priority filters, date ranges (inclusive and one-sided) |
| `utils/filtersUrl.test.ts` | URL round-trips, defaults, rejecting malformed shared-link params |
| `api/taskService.test.ts` | CRUD, persistence, validation errors, failure simulation |
| `hooks/useTaskMutations.test.tsx` | optimistic cache updates and rollback on failure, for update and delete |
| `components/workspace.test.tsx` | board rendering, debounced search, status filter, create-with-validation, delete confirmation, view switching |

`npm run test` runs the lot. The jsdom environment gets a few stubs in `src/test/setup.ts` (ResizeObserver, matchMedia, scroll APIs) and the virtualizer is mocked in the component tests since windowing needs real layout.

## Accessibility

A short list of what's covered:

- Dialogs trap focus, restore it on close, and close on Escape/backdrop (handled by Chakra's Dialog).
- Form errors are wired to their inputs via `aria-describedby` + `aria-invalid` and announced with `role="alert"`.
- Drag handles are real buttons with labels, so keyboard dragging works through dnd-kit's keyboard sensor.
- Filter chips expose `aria-pressed`, and result counts are announced with `aria-live`.
