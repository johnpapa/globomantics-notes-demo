# Globomantics Notes

A small Angular 22 note-taking app used as the demo for the Pluralsight course
**Applying Governance and Security in GitHub Copilot**. Everything in this repo
is fabricated: no real credentials, customer data, or production code.

> **Taking the course? Start with [SETUP.md](SETUP.md).** It's a 10-minute checklist that
> sets up your own copy so you can follow every clip. Do it by hand, or hand it to your AI
> agent.

Globomantics is Pluralsight's fictional company. Fictional names only. No
affiliation with or endorsement by any real company.

Notes are kept in a signal-based service and saved to `localStorage`. There is
no backend. Notes do not have tags yet; tag filtering is added live in the course.

## Prerequisites

To follow the course you need:

- **GitHub Copilot app** for macOS (or Windows), signed in with a GitHub account that has
  a Copilot plan (any plan works).
- **Git**. On a Mac, run `git --version`; if macOS offers to install the command line
  developer tools, accept.
- **Node.js 22.22.3 or later, or 24.15.0 or later** (required by Angular CLI 22), with
  npm 10 or later. Check with `node -v`.
- **Docker Desktop, installed and running.** The GitHub MCP server used in the course
  runs in a Docker container, so it can't connect while Docker is stopped.
- **A GitHub account** with access to this repository, to read and comment on issues.
- Optional: Chromium for the end-to-end tests (`npx playwright install chromium`).

[SETUP.md](SETUP.md) walks through creating your copy, cloning it, and the Copilot app
settings the course starts from.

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

## End-to-end tests

```bash
npx playwright install chromium   # first time only
npm run e2e
```

Playwright starts the dev server on port 4200 (or reuses one that is already
running) and drives the real app in Chromium at desktop and phone sizes. The
tests fail on any console error, so a clean run means the app is ready to demo.
Use `npm run e2e:ui` to watch them run.

## Reset the demo data

Notes are saved in the browser. To get the three starter notes back, open the
browser's developer tools and run `localStorage.removeItem('globomantics-notes')`,
then reload.

## Build

```bash
npm run build
```

## Project layout

| Path                                       | What it is                                                                                   |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `src/app/app.ts`                           | Root component that wires the list and editor together                                       |
| `src/app/notes/notes.service.ts`           | Notes state (signals) and `localStorage` persistence                                         |
| `src/app/notes/notes-list/notes-list.ts`   | Notes list component                                                                         |
| `src/app/notes/note-editor/note-editor.ts` | Note editor component                                                                        |
| `demo-sensitive/`                          | Fake secrets and customer data for the sandbox demo (see its README)                         |
| `.github/copilot-instructions.md`          | Repo guidance for Copilot. It is a request, not an enforced rule                             |
| `e2e/`                                     | Playwright end-to-end tests                                                                  |
| `SETUP.md`                                 | Set up your own copy for the course (for people and AI agents)                               |
| `.github/workflows/setup-course.yml`       | One-click workflow that creates the course issue in your copy                                |
| `.github/course/`                          | The course issue text and the branch rule that SETUP.md uses                                 |
| `.github/workflows/ci.yml`                 | Runs unit tests and a build (`build-and-test`) and Playwright tests (`e2e`) on pull requests |
