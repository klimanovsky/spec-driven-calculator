# ADR-0009: Docker path: pnpm image to build, unprivileged nginx to serve

- **Status:** Accepted (D-21 stays "Pending verification" until the `docker` CI job is green)
- **Date:** 2026-12-11
- **Spec links:** D-21, NFR-23; answers Q-6

## Context

NFR-23 asks for `docker compose up` to serve the production build on localhost, and for a compose service that runs `pnpm verify`. Q-6 asked which base image to use and whether to serve with a static web server or `vite preview`. The author moved this work from Increment 9 into Increment 0 and asked for a configurable port.

Checked 2026-12-11:

- [pnpm.io/docker](https://pnpm.io/docker) recommends the official `ghcr.io/pnpm/pnpm:12` image (Debian, standalone pnpm, no Node) with `pnpm runtime set node <major> -g`, a BuildKit cache mount for the store, and copying `pnpm-workspace.yaml` before installing. Tag `12.29.0` exists on GHCR.
- [nginx/nginx-unprivileged](https://hub.docker.com/r/nginx/nginx-unprivileged) is the maintained successor of the archived `nginxinc/nginx-unprivileged`. It runs nginx as a non-root user on port **8080**. Tag `1.30-alpine` is the current stable branch.
- `vite preview` is documented by Vite as a local preview, not a production server.

## Decision

- Multi-stage `Dockerfile`: `base` (pnpm 12.29.0 + Node 26) → `deps` (install from the lockfile, `--frozen-lockfile --ignore-scripts`) → `verify` (sources, `CMD pnpm verify`) → `build` (`pnpm build`) → `app` (`nginx/nginx-unprivileged:1.30-alpine` with `dist/` only).
- `compose.yaml`: service `app` maps `${PORT:-8080}:8080`, so `PORT=3000 docker compose up` changes the host port. Service `verify` sits behind the `verify` profile, so plain `docker compose up` starts only the app. Run the gates with `docker compose run --rm verify`.
- The dev container has no Docker, so a `docker` job in `ci.yml` builds both images, runs `verify` in the container and fetches the page. It is not a required check in the ruleset.

## Consequences

- The served image contains static files and nginx only: no Node, no source, non-root.
- The image needs no backend config. The app is a single page with no client-side routes.
- Bumping pnpm means changing `packageManager` and the `FROM` tag together.
