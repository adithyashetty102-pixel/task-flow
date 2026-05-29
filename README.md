# TaskFlow

## Project Overview

TaskFlow is a single-page task management application built as a frontend coding assessment. It consumes the [JSONPlaceholder](https://jsonplaceholder.typicode.com) public REST API to demonstrate full CRUD operations, real-time UI feedback, and a polished user experience.

The app presents tasks as a Kanban board with two columns — **Todo** and **Completed**. Users can create tasks, edit titles inline, drag cards between columns to toggle their status, delete tasks with a confirmation step, search and filter the list, and track progress through a live stats dashboard — all with optimistic UI so every action feels instant.

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript** (strict mode)
- **Tailwind CSS v4**
- **React Query** — data fetching and caching
- **Zustand** — client-side state management
- **dnd-kit** — drag and drop
- **Framer Motion** — animations
- **Zod + React Hook Form** — form validation
- **Sonner** — toast notifications
- **next-themes** — dark mode

## Setup and Installation

**Prerequisites:** Node.js 18+

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd taskflow

# 2. Install dependencies
npm install
```

Optionally create a `.env.local` file (the default value is already hardcoded as a fallback):

```env
NEXT_PUBLIC_API_URL=https://jsonplaceholder.typicode.com
```

## Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The page hot-reloads as you edit files.

## Building for Production

```bash
npm run build   # compile and optimise
npm run start   # serve the production build
```

## Features Implemented

**Core CRUD**
- **Create** — dialog form with title input and user dropdown; Zod validation (title required, valid userId); success/error toast; form resets on success; new task appears instantly via optimistic update
- **Read** — Kanban board fetching todos from `/todos` with pagination (10 per page); displays ID, title, completion status (strikethrough + checkmark badge), user avatar and name; skeleton loaders while fetching; error state with message
- **Update** — click any task title to edit inline (Enter to save, Escape to cancel); drag a card to the opposite column to toggle its completion status; changes reflect immediately in the UI
- **Delete** — hover a card to reveal the delete button; confirmation dialog before deletion; card removed instantly from the board

**Search & Filtering**
- Debounced title search (300 ms) in the sticky navbar
- Filter by completion status (All / Todo / Completed)
- Filter by assigned user (dropdown of all 10 mock users)
- Active filter badge + one-click clear

**Bonus Features**
- **Drag & drop** — `@dnd-kit` with pointer and touch sensors; works on mobile
- **Dark mode** — light/dark toggle persisted via `next-themes`
- **Stats dashboard** — animated cards showing total tasks, completed, pending, and completion rate with a progress bar
- **Framer Motion animations** — staggered card entry, page fade-in, animated progress bars
- **Optimistic UI** — all mutations update the Zustand store immediately and roll back on API error
- **Responsive design** — mobile-first layout; single-column board on small screens, two-column on desktop

## Approach and Design Decisions

**Kanban over a plain list** — A two-column board maps naturally onto the binary `completed` field and makes status changes tactile (drag instead of a checkbox). It also looks more like a real productivity tool than a todo list.

**Optimistic updates everywhere** — JSONPlaceholder always returns success responses, so the optimistic path is always the happy path. Even if it weren't, making every action instant and rolling back on failure is the right UX regardless of backend latency.

**Zustand for UI state, React Query for server state** — React Query owns fetching, caching, and deduplication of API calls. Zustand owns the mutable task list that mutations write to (current page tasks, filters, search). This keeps concerns cleanly separated without needing a context provider for everything.

**Inline editing over a modal** — Clicking a title to edit it in place is faster and less disruptive than opening a dialog. The cursor, focus ring, and underline make the editable state obvious without extra UI chrome.

**Debounced search in the navbar** — Putting search at the top-level navbar makes it always reachable without scrolling. Debouncing at 300 ms prevents filtering on every keystroke while still feeling responsive.

## Known Limitations and Future Improvements

**Current limitations**
- Data does not persist across page refreshes — JSONPlaceholder is a read-only mock API; this is intentional per its design
- No authentication — all 10 mock users and their tasks are visible to everyone

**Future improvements**
- Replace JSONPlaceholder with a real backend  for true persistence
- Add `localStorage` sync so created/edited tasks survive a refresh in the interim
- Bulk actions — select multiple tasks and complete or delete them in one step 
- Due dates and priority levels with colour-coded badges

## Project Structure

```
src/
├── app/              # Next.js App Router pages and layout
├── components/
│   ├── board/        # KanbanBoard, Column, DraggableTaskCard
│   ├── filters/      # Filter dropdowns
│   ├── layout/       # Navbar with search
│   ├── stats/        # StatsCards dashboard
│   ├── task/         # TaskCard, CreateTaskDialog, DeleteTaskDialog
│   └── ui/           # Shared primitives (Button, Input, Select, etc.)
├── hooks/            # useTaskMutations, useUsers, useStats
├── schemas/          # Zod validation schemas
├── services/         # JSONPlaceholder API calls
├── stores/           # Zustand task store (tasks, filters, pagination)
└── types/            # TypeScript interfaces
```

## API Reference

All data comes from [JSONPlaceholder](https://jsonplaceholder.typicode.com).

| Operation | Endpoint |
|-----------|----------|
| Fetch todos | `GET /todos?_start=n&_limit=n` |
| Fetch users | `GET /users` |
| Create todo | `POST /todos` |
| Update todo | `PUT /todos/:id` |
| Delete todo | `DELETE /todos/:id` |
