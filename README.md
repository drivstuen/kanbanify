# Kanbanify

A simple Kanban board for tracking issues across **Backlog → In Progress → Done**. New issues are automatically sorted into a category (`bug`, `chore` or `task`) by the backend, which uses Claude.

🔗 **Live app:** [kanbanify.drivstuen.no](https://kanbanify.drivstuen.no)
🛠️ **Backend (Go API):** [drivstuen/kanbanify-api](https://github.com/drivstuen/kanbanify-api)

The frontend is built with Next.js, TypeScript, HeroUI and Tailwind CSS. It talks to the Go backend through a built-in API proxy.

## Background

This project was built as part of my _minifagprøve_ (a smaller practice version of the Norwegian trade certificate exam, _fagprøve_) in spring 2025. The relevant tasks were:

- **Oppgave 3:** Build Kanbanify, a Kanban board where users create tasks and move them between the columns To Do, In Progress and Done, backed by a database.
- **Oppgave 4:** Extend it with an AI service that sorts each task into one of three categories based on its text.
- **Oppgave 5:** Explain the system architecture (user → backend → storage/AI → frontend) with a database diagram and a sequence diagram.

This repo is the frontend. The database and the AI classification live in [kanbanify-api](https://github.com/drivstuen/kanbanify-api).

> **Differences from the assignment:**
> - The _To Do_ column is called `backlog` in the code.
> - The assignment named the categories _Bug_, _Feature_ and _Chore_. This implementation uses `task` in place of _Feature_.

## Features

- Kanban board with three columns: `backlog`, `inProgress`, `done`
- Create, update and delete issues
- Issue types (variants): `task`, `bug`, `chore`, set automatically by the backend when an issue is created
- Light and dark theme
- Data fetching and caching with TanStack Query
- Docker image (ARM64) published to GitHub Container Registry

## Architecture

```
Browser ──► kanbanify.drivstuen.no (Next.js)
                 │  /api/* proxy
                 ▼
            kanbanify-api.drivstuen.no (Go API)
                 │
                 ├──► MySQL   (stores issues)
                 └──► Claude  (classifies new issues)
```

When you create an issue, the frontend sends it to the backend, which asks Claude for a category, saves the issue in MySQL and returns it with its `variant` set. In the backend's `DEMO` mode, the category is picked at random instead, so no AI calls are made.

## Tech stack

| Area       | Tools                                                                       |
| ---------- | --------------------------------------------------------------------------- |
| Framework  | [Next.js 15](https://nextjs.org/) (App Router, Turbopack)                   |
| UI         | [HeroUI v2](https://heroui.com/), Tailwind CSS, Tailwind Variants, Framer Motion |
| Data       | [TanStack Query](https://tanstack.com/query), [Zod](https://zod.dev/)       |
| Theming    | next-themes                                                                 |
| Language   | TypeScript                                                                  |
| Backend    | Go, Gin, MySQL, Claude ([kanbanify-api](https://github.com/drivstuen/kanbanify-api)) |
| Deployment | Docker (standalone Next.js output), GitHub Actions, GHCR                    |

## Getting started

### Prerequisites

- Node.js 22+
- Yarn (the repo uses `yarn.lock`)
- Access to a Kanbanify backend: either the hosted API or a local copy of [kanbanify-api](https://github.com/drivstuen/kanbanify-api)

### 1. Install dependencies

```bash
yarn install
```

### 2. Configure the backend URL

Create a `.env.local` file in the project root:

```bash
# Hosted backend
API_URL=https://kanbanify-api.drivstuen.no

# Or a local backend (kanbanify-api runs on port 8080 by default)
# API_URL=http://localhost:8080
```

The app proxies every request under `/api/*` to `API_URL`. The `/api` prefix is stripped:

| Frontend request         | Forwarded to                  |
| ------------------------ | ----------------------------- |
| `GET /api/issues`        | `GET {API_URL}/issues`        |
| `POST /api/issue`        | `POST {API_URL}/issue`        |
| `PATCH /api/issue`       | `PATCH {API_URL}/issue`       |
| `DELETE /api/issues/:id` | `DELETE {API_URL}/issues/:id` |

`NEXT_PUBLIC_API_URL` also works as a fallback. If neither is set, the proxy returns a `500` error with `API_URL is not configured`.

### 3. Start the dev server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) and go to the Kanban board.

## Scripts

| Command       | Description                         |
| ------------- | ----------------------------------- |
| `yarn dev`    | Start the dev server with Turbopack |
| `yarn build`  | Build for production                |
| `yarn start`  | Run the production build            |
| `yarn lint`   | Lint and auto-fix with ESLint       |
| `yarn format` | Format the code with Prettier       |

## Data model

```ts
type Issue = {
  id: string;
  title: string;
  description: string;
  status: 'backlog' | 'inProgress' | 'done';
  variant: 'task' | 'bug' | 'chore';
  createdAt?: string;
  updatedAt?: string;
};
```

## Project structure

```
├── app/
│   ├── api/[...path]/route.ts   # Proxy that forwards /api/* to the backend
│   ├── kanban/                  # Kanban board page, columns and issue dialogs
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page
│   └── providers.tsx            # HeroUI, theme and React Query providers
├── api/
│   ├── api/                     # API endpoints (urls.ts) and issue requests
│   └── hooks/                   # React Query hooks and query keys
├── components/                  # Shared UI components (Button, Card, Dialog, …)
├── config/                      # Site config and fonts
├── globalSchema/                # Zod schemas
├── http/                        # fetch wrappers (get, post, patch, del) and error handling
├── types/                       # Shared TypeScript types
├── Dockerfile
└── .github/workflows/release.yml
```

## Docker

The app builds as a [standalone](https://nextjs.org/docs/app/api-reference/config/next-config-js/output) Next.js server.

```bash
docker build -t kanbanify .
docker run -p 3000:3000 -e API_URL=https://kanbanify-api.drivstuen.no kanbanify
```

The production image runs as a non-root user and listens on port `3000`.

> **Note:** The Dockerfile targets `linux/arm64` (for example a Raspberry Pi or another ARM server).

## CI/CD

The GitHub Actions workflow `.github/workflows/release.yml` runs on every push to `main`, and you can also start it by hand. It:

1. Builds an ARM64 Docker image with Buildx and QEMU
2. Pushes it to `ghcr.io/drivstuen/kanbanify:latest`

```bash
docker pull ghcr.io/drivstuen/kanbanify:latest
```

## Related

- [kanbanify-api](https://github.com/drivstuen/kanbanify-api): the Go backend for this app

## License

[MIT](LICENSE)