# Quality gates and guardrails

| Field | Value |
|---|---|
| Status | Design approved at G2; implemented in Increment 0 |
| Date | 2026-12-11 |
| Spec links | §6 (G-1 … G-5), D-22, D-23, D-29, NFR-15, NFR-19, NFR-20 |
| Decision record | [ADR-0008](adr/0008-guardrails-and-delivery.md), [ADR-0007](adr/0007-testing-double-loop.md) |

## 1. Layers

Defense in depth, from advisory (top) to enforcing (bottom). Each layer is cheap where it runs often and strict where mistakes get expensive.

| Layer | Runs when | Checks | Tests? | Can the agent get around it? |
|---|---|---|---|---|
| **L0** `CLAUDE.md` | Every session (loaded as context) | Rules for workflow, architecture and conduct | — | Yes: it's guidance, not enforcement |
| **L1** Permissions (`.claude/settings.json`) | Every tool call | allow / ask / deny lists (§3) | — | Partly: Bash rules match command text |
| **L2** Stop hook | Each time Claude ends a turn | `pnpm typecheck` + `pnpm lint` | **No** | A second consecutive stop is let through (anti-loop) |
| **L3** Pre-commit (husky) | `git commit` | No commits on `main`; lint-staged (ESLint fix, Prettier); typecheck | **No** | `--no-verify` is denied in L1 |
| **L4** CI on pull requests | Every push to a PR branch | `verify` job (G-1, G-2, G-3, build); `e2e` job (G-5) | **Yes** | No: runs on GitHub |
| **L5** Ruleset on `main` | Merge | PR required; `verify` and `e2e` green; squash only; no force push or deletion; no bypass | — | No: enforced by GitHub, empty bypass list |
| **L6** Deploy | Push to `main` (after merge) | Pages deploy `needs: [verify, e2e]`, then a smoke check of the live site under the base path (Increment 10) | — | — |

**Why no tests in L2 and L3.** Strict TDD means a turn or a commit can end on a red test on purpose (the outer golden test stays red for the whole increment). Typecheck and lint must always pass. Tests must pass before merge, and L4 and L5 enforce that.

## 2. Gate mapping (SPEC §6)

| Gate | Threshold | Command | Where |
|---|---|---|---|
| G-1 Static checks | 0 errors, 0 warnings: `tsc --noEmit` (strict), ESLint `--max-warnings=0` (including NFR-15 and NFR-20 rules), Prettier check | `pnpm typecheck`, `pnpm lint`, `pnpm format:check` | L2 (typecheck + lint), L3, L4 |
| G-2 Tests and coverage | All pass. `src/domain/**` 100% lines and branches; whole project ≥ 90% lines, branches, functions, statements | `pnpm test` (Vitest, `--coverage`) | L4 |
| G-3 Traceability | Every FR, and every NFR verified by **T**, has a tagged test; every active `D-n` is referenced; no test cites an unknown ID | `pnpm trace` (`scripts/trace.ts`) | L4 |
| G-4 Mutation | — | — | **Backlog** (SPEC v0.2) |
| G-5 CI and e2e | Green `verify`; Playwright on Chromium, light and dark, axe with 0 violations; production build | GitHub Actions `ci.yml` | L4, L5, L6 |

`pnpm verify` = `typecheck && lint && format:check && test && trace && build`. CI runs exactly this, so a green local `verify` predicts a green `verify` job.

Coverage thresholds (`vitest.config.ts`, root level, since Vitest coverage is global across projects):

```ts
coverage: {
  provider: 'v8',
  include: ['src'],
  exclude: ['src/main.tsx', 'src/**/*.test.{ts,tsx}'],
  thresholds: {
    lines: 90, branches: 90, functions: 90, statements: 90,
    'src/domain/**': { lines: 100, branches: 100, functions: 100, statements: 100 },
  },
},
```

## 3. L1 Permissions

File `.claude/settings.json` (committed, shared). Precedence is **deny → ask → allow**, and the first match wins regardless of how specific a rule is ([permissions docs](https://code.claude.com/docs/en/permissions)). Personal approvals go to `.claude/settings.local.json` (git-ignored).

```json
{
  "permissions": {
    "allow": [
      "Bash(pnpm install)",
      "Bash(pnpm typecheck)",
      "Bash(pnpm lint *)",
      "Bash(pnpm format *)",
      "Bash(pnpm test *)",
      "Bash(pnpm exec vitest *)",
      "Bash(pnpm trace)",
      "Bash(pnpm build)",
      "Bash(pnpm verify)",
      "Bash(pnpm dev)",
      "Bash(pnpm test:e2e *)",
      "Bash(pnpm exec playwright test *)",
      "Bash(git status *)",
      "Bash(git diff *)",
      "Bash(git log *)",
      "Bash(git show *)",
      "Bash(git branch *)",
      "Bash(git switch *)",
      "Bash(git add *)",
      "Bash(git commit *)",
      "Bash(gh pr view *)",
      "Bash(gh pr checks *)",
      "Bash(gh pr diff *)",
      "Bash(gh run list *)",
      "Bash(gh run view *)",
      "Edit(src/**)",
      "Edit(e2e/**)",
      "Edit(tests/**)",
      "WebFetch(domain:nodejs.org)",
      "WebFetch(domain:pnpm.io)",
      "WebFetch(domain:vite.dev)",
      "WebFetch(domain:react.dev)",
      "WebFetch(domain:tailwindcss.com)",
      "WebFetch(domain:vitest.dev)",
      "WebFetch(domain:playwright.dev)",
      "WebFetch(domain:fast-check.dev)",
      "WebFetch(domain:v4.fast-check.dev)",
      "WebFetch(domain:eslint.org)",
      "WebFetch(domain:typescript-eslint.io)",
      "WebFetch(domain:www.typescriptlang.org)",
      "WebFetch(domain:mikemcl.github.io)",
      "WebFetch(domain:docs.github.com)",
      "WebFetch(domain:code.claude.com)",
      "WebFetch(domain:www.w3.org)"
    ],
    "ask": [
      "Bash(pnpm add *)",
      "Bash(pnpm remove *)",
      "Bash(pnpm update *)",
      "Bash(git push *)",
      "Bash(git merge *)",
      "Bash(git rebase *)",
      "Bash(gh pr create *)",
      "Bash(gh api *)",
      "Bash(gh repo *)",
      "Bash(docker *)",
      "Edit(docs/SPEC.md)",
      "Edit(tests/golden/**)",
      "Edit(CLAUDE.md)",
      "Edit(.claude/**)",
      "Edit(.github/**)",
      "Edit(.husky/**)",
      "Edit(package.json)",
      "Edit(pnpm-workspace.yaml)",
      "Edit(tsconfig*.json)",
      "Edit(eslint.config.*)",
      "Edit(vitest.config.*)",
      "Edit(playwright.config.*)",
      "Edit(vite.config.*)",
      "Edit(scripts/trace.ts)"
    ],
    "deny": [
      "Bash(gh pr merge *)",
      "Bash(git push --force*)",
      "Bash(git push -f*)",
      "Bash(git push * --force*)",
      "Bash(git reset --hard*)",
      "Bash(git commit --no-verify*)",
      "Bash(git commit -n*)",
      "Bash(git commit * --no-verify*)",
      "Bash(npm install*)",
      "Bash(npm i *)",
      "Bash(npm ci*)",
      "Bash(npx *)",
      "Bash(curl *)",
      "Bash(wget *)",
      "Bash(sudo *)",
      "Bash(rm -rf *)",
      "Bash(gh repo delete *)",
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(**/questionnaire*)",
      "Edit(**/questionnaire*)"
    ]
  }
}
```

Rationale by list:

- **allow:** the commands of the inner TDD loop, read-only git and gh, local commits on a branch (L3 still runs), source and test edits, and WebFetch on the official doc sites the tooling rule depends on.
- **ask:** anything that changes **what the gates check** (configs, hook, workflows, trace script), **the spec or its executable copy** (golden file), **dependencies** (NFR-21), or **remote state** (push, PR, API, repo).
- **deny:** bypassing L3 (`--no-verify`), rewriting history on a remote, the agent merging its own PR, npm or npx (pnpm only), raw HTTP clients (NFR-16; WebFetch is used for docs), secrets and personal data.

`.claude/settings.json` also holds the L2 hook (§4).

## 4. L2 Stop hook

Registered in `.claude/settings.json`. `Stop` has no matcher ([hooks docs](https://code.claude.com/docs/en/hooks)):

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/stop-typecheck-lint.sh",
            "timeout": 120
          }
        ]
      }
    ]
  }
}
```

`.claude/hooks/stop-typecheck-lint.sh`:

```bash
#!/usr/bin/env bash
# L2 gate: typecheck + lint at the end of every turn. Tests are NOT run, so TDD red steps stay possible.
set -uo pipefail
input="$(cat)"

# Anti-loop: if Claude is already continuing because of this hook, let it stop (L3/L4 still apply).
active="$(printf '%s' "$input" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{process.stdout.write(String(JSON.parse(s).stop_hook_active===true))}catch{process.stdout.write("false")}})')"
[ "$active" = "true" ] && exit 0

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
[ -f package.json ] || exit 0            # before the scaffold exists

if ! out="$( { pnpm -s typecheck && pnpm -s lint; } 2>&1 )"; then
  {
    echo "Stop hook (L2): typecheck or lint failed. Fix these before ending the turn."
    echo "Failing tests are allowed during TDD; type and lint errors are not."
    printf '%s\n' "$out" | tail -n 60
  } >&2
  exit 2                                  # exit 2 = block the stop, stderr goes back to Claude
fi
exit 0
```

Design notes:

- Exit 2 with stderr is used, not JSON output: one mechanism per hook, as the hooks guide advises.
- JSON is parsed with `node`, which is always present, rather than `jq`.
- Claude Code also caps consecutive stop-hook continuations at 8.

## 5. L3 Pre-commit

`.husky/pre-commit`:

```sh
branch="$(git branch --show-current)"
if [ "$branch" = "main" ]; then
  echo "pre-commit: commits on main are not allowed. Create a feature branch (see docs/PLAN.md)." >&2
  exit 1
fi
pnpm exec lint-staged
pnpm typecheck
```

`package.json`:

```json
{
  "scripts": { "prepare": "husky" },
  "lint-staged": {
    "*.{ts,tsx,mjs}": ["eslint --max-warnings=0 --fix", "prettier --write"],
    "*.{json,md,css,yml,yaml}": "prettier --write"
  }
}
```

The bootstrap commit with the docs (Increment 0) is made on `main` before husky is installed. It is the only direct commit to `main`.

## 6. L4 CI on pull requests

`.github/workflows/ci.yml` (shape; finalized in Increment 0, action versions checked against their READMEs then):

```yaml
name: ci
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }} # runs on main finish (Increment 10 review R3)
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/setup@fa36a5ef7dcdefc3a7cb25655c122e00cf6e636e # v3.1.2 (runs pnpm install, frozen in CI)
        with:
          runtime: node@26
          cache: true
      - run: pnpm verify
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: pnpm/setup@fa36a5ef7dcdefc3a7cb25655c122e00cf6e636e # v3.1.2
        with:
          runtime: node@26
          cache: true
      - run: pnpm exec playwright install --with-deps chromium
      - run: pnpm test:e2e
      - uses: actions/upload-artifact@v5
        if: ${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
  # deploy (Increment 10): needs [verify, e2e], if push to main; configure-pages@v6, upload-pages-artifact@v5, deploy-pages@v5; see §10
```

Sources: [pnpm CI](https://pnpm.io/continuous-integration) (pnpm/setup, no Corepack, no separate setup-node), [Playwright CI](https://playwright.dev/docs/ci-intro) (`--with-deps`, report artifact), [actions/checkout README](https://github.com/actions/checkout) (v7; docs.github.com examples still show v6).

Playwright config: `webServer` runs `pnpm build && pnpm preview` with `url` (not the deprecated `port`). Projects `chromium-light` and `chromium-dark` set `colorScheme`. Each runs the golden e2e rows, the keyboard rows, and an axe scan.

## 7. L5 Ruleset on `main`

Stored as `.github/rulesets/main.json` and applied once in Increment 0 (an "ask" action):
`gh api -X POST repos/{owner}/{repo}/rulesets --input .github/rulesets/main.json` ([REST docs](https://docs.github.com/en/rest/repos/rules)).

```json
{
  "name": "main: PR and green CI only",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "required_linear_history" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false,
        "allowed_merge_methods": ["squash"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [{ "context": "verify" }, { "context": "e2e" }]
      }
    }
  ]
}
```

- `required_approving_review_count: 0`: solo project. A PR is required, but approval is not (allowed by the API: minimum 0).
- `bypass_actors: []`: the owner can't skip the gate either.
- The repo setting allows squash merges only, to match.
- Order in Increment 0: docs commit on `main` → push → apply ruleset → every later change, including the scaffold, goes through a PR.
- If the API refuses with 403 (plan level), stop and ask the author. Don't weaken the design silently.

## 8. Protecting the gates

- Every gate file is an **ask** edit in L1 and appears in the PR diff: `vitest.config.*`, `eslint.config.*`, `tsconfig*.json`, `playwright.config.*`, `.husky/**`, `.claude/**`, `.github/**`, `scripts/trace.ts`, `tests/golden/**`.
- CLAUDE.md forbids `eslint-disable`, `@ts-ignore`/`@ts-expect-error`, `.skip`/`.only`, and lowering thresholds without the author's approval. ESLint backs this up with built-ins, no extra plugin: `linterOptions.noInlineConfig: true` (inline `eslint-disable` comments are ignored), `@typescript-eslint/ban-ts-comment`, and `no-restricted-properties` for `it.only`, `describe.only` and `test.only`.
- `trace` fails when a test cites a non-existent ID, so tags can't be invented to satisfy G-3.

## 9. Running the gates locally

| Goal | Command |
|---|---|
| Fast inner loop | `pnpm exec vitest --project domain` (watch) |
| Everything CI's `verify` job runs | `pnpm verify` |
| End-to-end | `pnpm test:e2e` |
| One gate | `pnpm typecheck` · `pnpm lint` · `pnpm format:check` · `pnpm test` · `pnpm trace` |

## 10. Implementation notes (Increment 0)

The committed files are authoritative. Where they differ from the design above:

- **L1 paths.** `Edit(...)` rules use `/`-anchored patterns (`Edit(/docs/SPEC.md)`), which anchor at the project root whatever the current directory ([permissions docs](https://code.claude.com/docs/en/permissions)). Added to **allow:** `pnpm install --frozen-lockfile`, `pnpm exec prettier *`, WebFetch for `docs.docker.com` and `hub.docker.com`. Added to **ask:** `.prettierignore`, `Dockerfile`, `compose.yaml`. Added to **deny:** `git push * -f*`, `git commit * -n *`.
- **G-3 scope.** `pnpm trace` requires tagged tests only for IDs of increments marked `In progress` or `Done` in PLAN §5 (author's decision; SPEC v0.3).
- **Gate tests.** `tests/lint/architecture.test.ts` lints snippets in memory to prove that the NFR-15, NFR-16 and NFR-20 rules, `noInlineConfig` and the `.only`/`.skip` ban actually fire. `scripts/trace.test.ts` covers the trace parser with fixture docs.
- **Prettier scope.** Markdown is in `.prettierignore`: Prettier would re-pad every table in SPEC, PLAN and the ADRs and hide real changes in review diffs. Code, JSON, CSS and YAML are checked.
- **L6 (Increment 10).** The `deploy` job runs only on push to `main` after `verify` and `e2e`. `pages: write` and `id-token: write` are granted to that job only. After deploying, it smoke-checks the live site: the served `index.html` is this build (cache-busting query), its script and stylesheet sit under the base path, and the stylesheet's font `url()` resolves. Workflow concurrency cancels superseded PR runs only, so a deploy on `main` is never cut off (review R3).
- **L4.** A third job, `docker`, builds the images, runs `pnpm verify` in the container and serves the app (NFR-23, ADR-0009). It is not in the ruleset's required checks.
- **Lint extras.** `@typescript-eslint/switch-exhaustiveness-check` (exhaustive switches over unions), `no-restricted-syntax` for default exports in `src/`, `no-restricted-globals` for network APIs in `src/` (NFR-16) and for `Number`, `parseFloat`, `parseInt` and `Math` in `src/domain/` (ADR-0005).
- **L3 pre-push.** `.husky/pre-push` refuses any push that updates or deletes the remote `main`, and the L1 deny list blocks `git push` to `main`, `+refspec` force pushes and `git push --no-verify`. Both are client-side conveniences. The L5 ruleset (`.github/rulesets/main.json`, applied as ruleset 29314492) is what enforces it on GitHub.
- **Code review of PR #1 (R1–R3).** `scripts/test-globs.ts` is the single list of test locations used by `vitest.config.ts`, `playwright.config.ts` (`testMatch`) and `pnpm trace`; a test-like file no project runs fails G-3. The `.only`/`.skip` ban is a `no-restricted-syntax` rule on test files that also rejects `.skipIf`, `.runIf`, `.fixme` and chained forms (`test.describe.skip`, `it.concurrent.skip`). Domain import restrictions are shared constants, so the `decimal.ts` override keeps them, and the domain glob covers `.tsx`.
