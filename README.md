# Northstar Notes

A small Angular 22 note-taking app used as the demo for the Pluralsight course
**Applying Governance and Security in GitHub Copilot**. Everything in this repo
is fabricated: no real credentials, customer data, or production code.

Notes are kept in a signal-based service and saved to `localStorage`. There is
no backend. Notes do not have tags yet; tag filtering is added live in the course.

## Prerequisites

- Node.js 22.22.3 or later, or 24.15.0 or later (required by Angular CLI 22)
- npm 10 or later

## Install

```bash
npm ci
```

## Run

```bash
npm start
```

Then open http://localhost:4200.

## Test

```bash
npm test
```

Tests run once, headless, with Vitest and jsdom. There is one spec per component
and service.

## Build

```bash
npm run build
```

## Project layout

| Path | What it is |
| --- | --- |
| `src/app/app.ts` | Root component that wires the list and editor together |
| `src/app/notes/notes.service.ts` | Notes state (signals) and `localStorage` persistence |
| `src/app/notes/notes-list/notes-list.ts` | Notes list component |
| `src/app/notes/note-editor/note-editor.ts` | Note editor component |
| `demo-sensitive/` | Fake secrets and customer data for the sandbox demo (see its README) |
| `.github/copilot-instructions.md` | Repo guidance for Copilot. It is a request, not an enforced rule |
| `.github/workflows/ci.yml` | Runs `npm ci`, `npm test`, and a build on pull requests |
