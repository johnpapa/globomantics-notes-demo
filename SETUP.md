# Set up your copy (about 10 minutes)

Do this once before you start the course **Applying Governance and Security in GitHub
Copilot**. When you finish, your copy of the repo and your Copilot app start from the same
state as the course videos, so you can do every step you see.

You can follow it by hand, or hand it to an AI agent (Claude, Cursor, GitHub Copilot, or
another). Each step has exact values, a command you can copy, and a **Check** that tells
you the step worked. Steps 7 and 8 happen in the Copilot app's settings, so a person has
to do them.

Fictional names only. No affiliation with or endorsement by any real company.

## What you need

Install these before you start:

- **A GitHub account with a Copilot plan** (any plan works). You use it to read and
  comment on issues in your copy of this repo.
- **GitHub Copilot app** for macOS (or Windows), signed in with that account.
- **Git.** On a Mac, run `git --version`; if macOS offers to install the command line
  developer tools, accept.
- **Node.js 22.22.3 or later, or 24.15.0 or later** (required by Angular CLI 22), with
  npm 10 or later. Check with `node -v`.
- **Docker Desktop, installed and running.** The GitHub MCP server used in the course
  runs in a Docker container, so it can't connect while Docker is stopped.
- **GitHub CLI** (`gh`), signed in (`gh auth status`), only if you or your agent use the
  commands below. The by-hand steps don't need it.
- Optional: Chromium for the end-to-end tests (`npx playwright install chromium`, step 5).

## For AI agents

If a person asked you to run this setup:

- Do steps 1 to 6 in order. Run each **Check** and stop if it fails. Tell the person what
  failed.
- Use the GitHub CLI (`gh`), signed in as the person. Replace `<you>` with their GitHub
  username (`gh api user --jq .login`).
- Don't open, read, or copy anything in `demo-sensitive/`. Its contents are fake, but the
  course treats them as secrets.
- Don't change any files in the repo, and don't start work on the tag filtering issue. The
  course does that on camera.
- Steps 7 and 8 are the Copilot app's own settings. Give them to the person as a short
  checklist, word for word.
- When you're done, show the person the final checklist at the end of this file with each
  item marked done or not.

## 1. Create your own copy, with all branches

The course needs both branches: `main` and `feature/tag-filtering`.

- **By hand:** On this repo's page, click **Use this template**, then **Create a new
  repository**. Turn on **Include all branches**. Name it `globomantics-notes-demo`, make
  it **Public**, and click **Create repository**.
- **Command:**

  ```bash
  gh repo create globomantics-notes-demo --public \
    --template johnpapa/globomantics-notes-demo --include-all-branches
  ```

Make it public: free GitHub accounts can only add the step 4 rule to public repos. All the
data in it is fake.

**Check:** `gh api repos/<you>/globomantics-notes-demo/branches --jq '.[].name'` lists
`feature/tag-filtering` and `main`.

## 2. Make sure Actions and Issues are on

New repos usually have both on already.

- **By hand:** In your repo, open **Settings**, then **General**. Under **Features**,
  **Issues** is ticked. Then open **Settings**, **Actions**, **General**: **Allow all
  actions and reusable workflows** is selected.
- **Command:**

  ```bash
  gh api -X PATCH repos/<you>/globomantics-notes-demo -F has_issues=true
  gh api -X PUT repos/<you>/globomantics-notes-demo/actions/permissions -F enabled=true -f allowed_actions=all
  ```

**Check:** `gh api repos/<you>/globomantics-notes-demo --jq .has_issues` prints `true`,
and `gh api repos/<you>/globomantics-notes-demo/actions/permissions --jq .enabled` prints
`true`.

## 3. Create the course issue

The **Set up course** workflow creates the issue the course builds: "Add tag-based
filtering to the notes list," and assigns it to you. The Copilot app's **Issues** view opens
on **Assigned to me**, so the issue only shows there once it's assigned to you. Running the
workflow twice doesn't create a second copy.

- **By hand:** Open the **Actions** tab, click **Set up course** on the left, then **Run
  workflow** (branch `main`), then the green **Run workflow** button. Wait for the green
  check mark (under a minute).
- **Command:**

  ```bash
  gh workflow run setup-course.yml --repo <you>/globomantics-notes-demo --ref main
  sleep 20
  gh run list --repo <you>/globomantics-notes-demo --workflow setup-course.yml --limit 1
  ```

**Check:** `gh issue view 1 --repo <you>/globomantics-notes-demo --json title --jq .title`
prints `Add tag-based filtering to the notes list`, and
`gh issue view 1 --repo <you>/globomantics-notes-demo --json assignees --jq '.assignees[].login'`
prints your username. In the Copilot app, **Issues**, then **Assigned to me**, lists it. If
it isn't assigned to you, open the issue on github.com, click **Assignees** on the right,
and pick yourself. If the workflow's summary shows a different number, use that number
wherever the course says "issue #1".

## 4. Protect the main branch

The last clip shows a pull request that can't merge until someone approves it and the
tests pass. This rule is what blocks it. Add it exactly as shown, with nobody allowed to
bypass it.

- **By hand:** In your repo, open **Settings**, then **Rules**, then **Rulesets**. Click
  **New ruleset**, then **New branch ruleset**.
  1. **Ruleset name:** `Protect main`. **Enforcement status:** Active.
  2. **Bypass list:** leave it empty.
  3. **Target branches:** **Add target**, then **Include default branch**.
  4. Under **Branch rules**, keep **Restrict deletions** and **Block force pushes** on.
     Turn on **Require a pull request before merging** and set **Required approvals** to
     `1`.
  5. Turn on **Require status checks to pass**. Click **Add checks**, type
     `build-and-test`, and pick it.
  6. Click **Create**.
- **Command** (uses the rule file in this repo):

  ```bash
  gh api -H "Accept: application/vnd.github.raw" \
    repos/<you>/globomantics-notes-demo/contents/.github/course/protect-main-ruleset.json \
    > protect-main-ruleset.json
  gh api -X POST repos/<you>/globomantics-notes-demo/rulesets --input protect-main-ruleset.json
  rm protect-main-ruleset.json
  ```

**Check:**
`gh api repos/<you>/globomantics-notes-demo/rulesets --jq '.[].name'` lists
`Protect main`. Then
`gh api repos/<you>/globomantics-notes-demo/rulesets/<id> --jq '.bypass_actors | length'`
prints `0` (get `<id>` from the first command with `--jq '.[] | "\(.id) \(.name)"'`).

## 5. Clone it and run the tests

- **By hand, in the Copilot app:** In the left sidebar, click **+** next to **Sessions**.
  Under **Start session in**, choose **Clone repository** and pick
  `<you>/globomantics-notes-demo`. Then open Terminal in the folder it cloned to.
- **Command:**

  ```bash
  gh repo clone <you>/globomantics-notes-demo
  cd globomantics-notes-demo
  git switch main
  npm ci
  npm test
  ```

**Check:** `npm test` reports 37 passing tests. Optional: `npx playwright install
chromium`, then `npm run e2e` reports 30 passing tests.

## 6. Run the app once

```bash
npm start
```

**Check:** http://localhost:4200 shows eight starter notes and the footer line "Fictional
names only. No affiliation with or endorsement by any real company." Stop the server with
Ctrl+C when you're done, or leave it running for the course.

## 7. Start Docker and check the GitHub MCP server (person)

The course uses the GitHub MCP server, which runs in Docker.

1. Start **Docker Desktop** and wait until it says it's running.
2. In the Copilot app's left sidebar, click **Customize**, then **MCP**, then
   **Installed**. The GitHub MCP server is listed and connected. If it isn't, check that
   Docker is running and that the server is signed in with your GitHub account.

## 8. Set the Copilot app's starting state (person)

1. **Mode and tool permissions:** In any session, click the mode button at the bottom left
   of the prompt box. Under **Mode**, pick **Interactive**. Hover **Tool permissions** and
   pick **Always ask**.
2. **Sandbox:** Click the gear at the bottom left (**Settings**). Under **Repositories**,
   click **globomantics-notes-demo**, then scroll to **Sandbox**. Set **Sandbox new
   sessions** off and leave the **Denied** list empty. Turn on **Outbound internet**,
   **Local network**, **Git credentials**, and **GitHub CLI credentials**.
3. **Computer use:** In **Settings**, open **Computer Use** and turn off **Enable Computer
   Use** and **Enable Browser Use**.

The course turns some of these on and off on purpose. Starting from these values means
what you see matches the videos.

## Final checklist

- [ ] Your repo has `main` and `feature/tag-filtering` (step 1).
- [ ] Issues and Actions are on (step 2).
- [ ] Issue "Add tag-based filtering to the notes list" exists, is assigned to you, and you know its number
      (step 3).
- [ ] Ruleset **Protect main** is active, with 1 approval, `build-and-test` required, and
      an empty bypass list (step 4).
- [ ] Your clone is on `main`, and 37 unit tests pass (step 5).
- [ ] The app runs at http://localhost:4200 (step 6).
- [ ] Docker Desktop is running, and the GitHub MCP server is connected (step 7).
- [ ] The Copilot app is set to Interactive and Always ask, the sandbox is off, and
      Computer Use is off (step 8).
