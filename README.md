# GitHub Codebase Intelligence

A Chrome extension that helps developers understand public GitHub repositories
through repository analysis and AI.

This repository is in early scaffolding — no product features are implemented
yet. The eventual architecture:

```
Chrome Extension -> Backend API -> GitHub API + AI
```

## Structure

```
apps/
  extension/   React + TypeScript + Vite, Chrome Extension Manifest V3
  api/         Node.js + Express + TypeScript
packages/
  shared/      Code shared between apps
```

## Development

Install dependencies from the repo root:

```
npm install
```

Run the extension dev server:

```
npm run dev:extension
```

Run the API dev server:

```
npm run dev:api
```
