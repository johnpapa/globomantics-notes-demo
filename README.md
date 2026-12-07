# Globomantics Notes

A small Angular 22 note-taking app used as the demo for the Pluralsight course
**Applying Governance and Security in GitHub Copilot**. Everything in this repo
is fabricated: no real credentials, customer data, or production code.

![Globomantics Notes, with the notes list on the left and a note open in the editor](docs/screenshot.png)

> **Taking the course? Start with [SETUP.md](SETUP.md).** It lists everything you need and
> walks you through a 10-minute setup of your own copy, so you can follow every clip. Do it
> by hand, or use the prompt below with your AI agent.
>
> **Finished the course?** [TEAM-CHECKLIST.md](TEAM-CHECKLIST.md) is a one-page starting
> point for your team and your admin. Keep what fits, and drop the rest.

Globomantics is Pluralsight's fictional company. Fictional names only. No
affiliation with or endorsement by any real company.

Notes are kept in a signal-based service and saved to `localStorage`. There is
no backend. Notes do not have tags yet; tag filtering is added live in the course.

## Set up with your AI agent

Use an AI agent like Claude Code, GitHub Copilot, or Cursor? Paste this prompt into it. It
follows [SETUP.md](SETUP.md) for you and stops when a step needs you, like signing in to
GitHub or changing a setting in the Copilot app.

```text
Set me up to follow the Pluralsight course "Applying Governance and Security in GitHub Copilot". Read https://github.com/johnpapa/globomantics-notes-demo/blob/main/SETUP.md and follow its "For AI agents" section: create my own copy of the repo from the template, clone it, run the setup script, and check that the app runs. Stop and ask me whenever a step needs me. When you're done, tell me the steps I still need to do myself.
```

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

Notes are saved in the browser. To get the eight starter notes back, click
**Reset sample notes** at the top right of the app, then **Reset**.

## Build

```bash
npm run build
```

## Project layout

| Path                                       | What it is                                                                                                                                           |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/app.ts`                           | Root component that wires the list and editor together                                                                                               |
| `src/app/notes/notes.service.ts`           | Notes state (signals) and `localStorage` persistence                                                                                                 |
| `src/app/notes/notes-list/notes-list.ts`   | Notes list component                                                                                                                                 |
| `src/app/notes/note-editor/note-editor.ts` | Note editor component                                                                                                                                |
| `src/app/confirm-dialog/confirm-dialog.ts` | Confirm dialog used for Delete and Reset sample notes                                                                                                |
| `.secrets/`                                | Not in the repo. setup.sh writes fake secrets and customer data here on your machine for the sandbox demo, and `.gitignore` keeps it out of git      |
| `scripts/check-config.mjs`                 | `npm run check-config`: checks that your local settings in `.secrets/.env` are all there, and prints them                                            |
| `.github/copilot-instructions.md`          | Repo guidance for Copilot. It is a request, not an enforced rule                                                                                     |
| `e2e/`                                     | Playwright end-to-end tests                                                                                                                          |
| `SETUP.md`                                 | Set up your own copy for the course (for people and AI agents)                                                                                       |
| `PROMPTS.md`                               | Every prompt the course types into the Copilot app, in clip order                                                                                    |
| `MODES-AND-PERMISSIONS.md`                 | Cheat sheet: what each mode and tool permission does, and all nine pairings                                                                          |
| `.github/workflows/setup-course.yml`       | Optional: from the Actions tab, rebuilds `teammate/tag-filtering` and creates the course issue. It can't add the branch rule; setup.sh does all of it |
| `.github/course/`                          | The setup scripts, the course issue text, the branch rule that SETUP.md uses, and the repo hook clip 2.6 copies into `.github/hooks/`                |
| `.github/workflows/ci.yml`                 | Runs unit tests and a build (`build-and-test`) and Playwright tests (`e2e`) on pull requests                                                         |

## License

[MIT](LICENSE)
