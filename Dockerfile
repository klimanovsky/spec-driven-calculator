# syntax=docker/dockerfile:1
# Docker path (NFR-23, D-21). Q-6: build with the official pnpm image, serve the static build with
# nginx-unprivileged (non-root, listens on 8080).
# Sources: https://pnpm.io/docker, https://hub.docker.com/r/nginx/nginx-unprivileged

# --- base: pnpm 12 (pinned as in package.json) with the Node 26 runtime managed by pnpm ---
FROM ghcr.io/pnpm/pnpm:12.29.0 AS base
RUN pnpm runtime set node 26 -g
WORKDIR /app

# --- deps: install from the lockfile only, so this layer is reused until dependencies change ---
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# --ignore-scripts: skips the root `prepare` (husky needs .git); no dependency needs a build script.
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --store-dir /var/cache/pnpm --frozen-lockfile --ignore-scripts

# --- verify: all local gates in the container (`docker compose run --rm verify`) ---
FROM deps AS verify
COPY . .
CMD ["pnpm", "verify"]

# --- build: the production bundle ---
FROM verify AS build
RUN pnpm build

# --- app: static files only, served as a non-root user ---
FROM nginx/nginx-unprivileged:1.30-alpine AS app
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
