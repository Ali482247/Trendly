# Trendly

## Overview

Trendly is a React + Vite front-end application. This document describes how to run the project locally and using Docker.

## Prerequisites

- Node.js 18+ (for local development)
- pnpm (recommended; CI uses pnpm) or npm
- Docker 24+ (for containerized runs)
- Docker Compose v2 (optional, for `docker compose` workflows)

## Local development

Install dependencies:

```bash
pnpm install
# or: npm install
```

Start the development server:

```bash
pnpm run dev
# or: npm run dev
```

By default, Vite serves the app on `http://localhost:5173`.

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

This will serve the built app (by default on `http://localhost:4173`).

## Running with Docker

The Docker configuration is located in the `docker` directory.

Build the Docker image from the project root:

```bash
docker build -t trendly -f docker/Dockerfile .
```

Run the container:

```bash
docker run --rm -p 4173:4173 trendly
```

The application will be available at `http://localhost:4173`.

## Running with Docker Compose

The repository includes a `docker/docker-compose.yml` file that defines a single `web` service based on the provided Dockerfile.

Build and start the stack from the project root:

```bash
docker compose -f docker/docker-compose.yml up --build
```

Stop the stack:

```bash
docker compose -f docker/docker-compose.yml down
```

When using Docker Compose, the app will also be available at `http://localhost:4173`.

## API base URL (local development)

The app calls the backend using `VITE_API_BASE_URL` (see `src/shared/api/client.ts`). For local development, create a `.env` file in the project root with:

```bash
VITE_API_BASE_URL=http://localhost:5000
```

(or the URL/port your backend uses). If unset, the client uses an empty base URL. Production and dev builds set this at build time in CI (see CI/CD below).

## Project scripts

The most relevant npm scripts are:

- `npm run dev` – start the Vite development server
- `npm run build` – create a production build
- `npm run preview` – preview the production build
- `npm run typecheck` – run TypeScript type checking

## CI/CD

Deploys use the org-level **self-hosted runner** (`trendly-runner`) on the server. No SSH or deploy keys are required.

- **Branch strategy:** Push to `main` builds a new **Docker image** (with `VITE_API_BASE_URL=https://api.trendly.uz`), pushes it to GHCR, and deploys the **production** container (trendly.uz). Push to `dev` does the same for **development** (dev.trendly.uz) with `VITE_API_BASE_URL=https://api.dev.trendly.uz`.
- **Workflow:** `.github/workflows/deploy.yml` runs on the runner: checkout → build Docker image (from `docker/Dockerfile`, build-arg `VITE_API_BASE_URL` set by branch) → push to `ghcr.io/<org>/trendly-frontend:main` or `:dev` → pull image → stop/remove old container → run new container (`trendly-frontend` on port 4173 or `trendly-frontend-dev` on port 4174). Nginx proxies trendly.uz and dev.trendly.uz to these ports.
- **Server setup:** The server needs Docker and the runner user in the `docker` group. Nginx config is in the [frontend-server](https://github.com/UzInfoCom/frontend-server) repo.
