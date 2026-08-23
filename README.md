# GitHub Codebase Intelligence

A Chrome extension paired with a backend API that helps developers quickly understand an unfamiliar public GitHub repository. It combines deterministic repository analysis with optional AI-generated insights, surfacing a repository's structure, technologies, health, and important files without requiring the developer to clone or manually explore the codebase first.

## Features

**Repository detection**

- Automatically detects when the active browser tab is a public GitHub repository page (`useActiveTabRepository` hook, `parseGithubRepositoryUrl`).
- The popup shows detection status and hands off to the side panel for the full analysis view.

**Repository analysis**

- A deterministic, non-AI analysis pipeline (`analyzeRepository`) that inspects the repository's file tree and key files.

**Repository Health**

- A transparent 0–10 score based on signals such as README presence, a dependency manifest, recognizable tests, TypeScript usage, linting/formatting configuration, CI configuration, a declared license, and recent activity.

**Technologies, Structure, and Important Files**

- Detected languages, frameworks, and tools with supporting evidence.
- A breakdown of top-level directories and files.
- Important files and directories ranked by priority with a reason for each.

**Learning Path**

- An ordered, numbered sequence of files and directories worth reading first, derived from the important files and directories.

**AI Repository Overview**

- A Gemini-generated narrative summary covering purpose, architecture, codebase structure, key flows, important files, developer onboarding guidance, and technical observations.

**Advanced Intelligence**

- A deeper AI-generated report covering architecture relationships, dependencies, application flows, a developer change guide, and risks/complexity, informed by the content of a small set of selected source files.

**Analysis history / cached results**

- AI Repository Overview and Advanced Intelligence results are saved locally in the browser (`chrome.storage.local`) and can be revisited later without regenerating them.

**Markdown export**

- AI Repository Overview and Advanced Intelligence results can be exported as Markdown files, entirely client-side.

**Chrome extension popup + side panel**

- A lightweight popup for quick repository detection and handoff, and a persistent side panel that hosts the full analysis UI and stays in sync as the user switches tabs.

## How it works

```
GitHub repository page
        ↓
Chrome extension detects the repository
        ↓
Backend API fetches repository data from GitHub
        ↓
Deterministic repository analysis
        ↓
(optional) AI Repository Overview / Advanced Intelligence via Gemini
        ↓
Results displayed in the extension side panel
```

The deterministic analysis works independently of AI. AI Repository Overview and Advanced Intelligence are generated on demand and reuse the same deterministic analysis as their evidence base before calling Gemini.

## Tech stack

**Frontend / Chrome Extension**

- React, TypeScript, Vite
- Chrome Extension Manifest V3 (popup, side panel, background service worker)

**Backend**

- Node.js, Express, TypeScript
- Zod (schema validation)
- cors

**AI**

- Google Gemini via `@google/genai`

**Tooling**

- npm workspaces (monorepo)
- Oxlint (linting)
- Prettier (formatting)

## Setup

Install dependencies from the repository root:

```
npm install
```

The backend reads configuration from a local `.env` file at `apps/api/.env`. This file is git-ignored and must never be committed. Create it with the following variables as needed:

| Variable              | Required                          | Purpose                                                                                                     |
| --------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `PORT`                | No (defaults to `3001`)           | Port the API server listens on.                                                                             |
| `NODE_ENV`            | No (defaults to `development`)    | Environment mode; affects CORS behavior (see below).                                                        |
| `GITHUB_API_BASE_URL` | No (defaults to GitHub's API)     | Base URL for GitHub's REST API.                                                                             |
| `GITHUB_RAW_BASE_URL` | No (defaults to raw GitHub host)  | Base URL for fetching raw file content.                                                                     |
| `GITHUB_TOKEN`        | No, but recommended in production | Authenticates requests to GitHub's API; without it, GitHub's much lower unauthenticated rate limit applies. |
| `GEMINI_API_KEY`      | Only for AI features              | Enables AI Repository Overview and Advanced Intelligence.                                                   |
| `GEMINI_MODEL`        | No (has a default model)          | Overrides the Gemini model used.                                                                            |
| `ALLOWED_ORIGINS`     | Only when `NODE_ENV=production`   | Comma-separated list of origins allowed by CORS in production.                                              |

Without `GEMINI_API_KEY`, all deterministic analysis features still work; only AI Repository Overview and Advanced Intelligence are unavailable.

## Running the project

From the repository root:

```
npm run dev:api
```

Starts the backend API in watch mode.

```
npm run dev:extension
```

Starts the Vite development server for the extension.

Each app can also be run directly from its own directory (`apps/api` or `apps/extension`) using `npm run dev`.

## Chrome extension installation

Build the extension:

```
cd apps/extension
npm run build
```

This produces a `dist` directory at `apps/extension/dist`. To load it in Chrome:

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `apps/extension/dist` directory.

The backend API must be running for the extension to fetch repository analysis or AI results.

## Deployment

**Backend (Render)**

The API is deployed as a Render web service, built from the repository root (not `apps/api`), since it's an npm workspaces monorepo and dependencies are installed from the root `package-lock.json`.

- Build command: `npm install && npm run build --workspace=apps/api`
- Start command: `npm run start --workspace=apps/api`
- Health check path: `/health`

Set these environment variables in the Render dashboard (never in a committed file):

| Variable          | Value                                                                                                                      |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`        | `production`                                                                                                               |
| `GITHUB_TOKEN`    | A GitHub personal access token (secret).                                                                                   |
| `GEMINI_API_KEY`  | A Gemini API key (secret).                                                                                                 |
| `ALLOWED_ORIGINS` | Comma-separated list of allowed origins, including the extension's `chrome-extension://<extension-id>` origin (see below). |

`GITHUB_TOKEN` and `GEMINI_API_KEY` are secrets: never commit them, and never hardcode them into extension or backend source. `ALLOWED_ORIGINS` and `NODE_ENV` are plain configuration, not secrets.

**Extension → API connection**

The extension talks to the API at a build-time URL (`apps/extension/src/lib/config.ts`): `http://localhost:3001` in development, and the deployed Render URL in a production build (`npm run build`). The production URL is also declared in `apps/extension/public/manifest.json` under `host_permissions`, since Manifest V3 requires the API host to be explicitly permitted.

**Finding the Chrome extension ID and updating `ALLOWED_ORIGINS`**

1. Build the extension (`cd apps/extension && npm run build`) and load `apps/extension/dist` as an unpacked extension via `chrome://extensions` (Developer mode on).
2. Chrome assigns an ID shown on the extension's card on that page (a 32-character string).
3. Add `chrome-extension://<that-id>` to the Render `ALLOWED_ORIGINS` value. In production, CORS only allows an exact match against this list (see `apps/api/src/config/cors.ts`), so the origin must be added verbatim.
4. If the extension is later published to the Chrome Web Store or reloaded unpacked from a different machine, its ID can change — update `ALLOWED_ORIGINS` to match.

## AI behavior

AI Repository Overview and Advanced Intelligence depend on a configured Gemini API key. If `GEMINI_API_KEY` is not set, requests to those two features return a clear error, while the rest of the application continues to work.

Both AI endpoints are rate-limited to protect the AI provider from excessive use: a maximum of 10 requests per 10 minutes per client, shared across both AI Repository Overview and Advanced Intelligence combined.

## Limitations / notes

- Works only with public GitHub repositories; there is no authentication or private-repository access.
- AI-generated content may occasionally be inaccurate and should be treated as a starting point, not a verified fact.
- Rate limiting is in-memory and scoped to a single running server instance.
- The repository does not currently include an automated test suite.

## License

[MIT License](LICENSE)

Copyright © 2026 Sameer Ahmad
