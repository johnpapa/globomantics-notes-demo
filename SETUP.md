# Set up your copy (about 10 minutes)

Do this once before you start the course **Applying Governance and Security in GitHub
Copilot**. When you finish, your copy of the repo and your Copilot app start from the same
state as the course videos, so you can do every step you see.

A workflow on github.com and a setup script do most of the work. Only the steps marked
**(person)** need you: making your copy, a few clicks on github.com, starting Docker, and
the Copilot app's own settings. You don't need the GitHub CLI. You can follow this file
yourself, or hand it to an AI agent (Claude, Cursor, GitHub Copilot, or another).

Fictional names only. No affiliation with or endorsement by any real company.

## What you need

Install these before you start:

- **A GitHub account with a Copilot plan** (any plan works).
- **GitHub Copilot app** for macOS (or Windows), signed in with that account and updated
  to the latest version. Menus can move between versions.
- **A web browser** signed in to github.com with the same account. Some clips use it.
- **Git.** On a Mac, run `git --version`; if macOS offers to install the command line
  developer tools, accept.
- **Node.js 24.15.0 or later on 24.x** (recommended), **22.22.3 or later on 22.x**, or
  **26 or later**, with npm 10 or later. Angular CLI 22 doesn't support Node 23 or 25.
  Check with `node -v`.
- **Docker Desktop.** Step 5 starts it. The GitHub MCP server used in the course runs in
  a Docker container, so it can't connect while Docker is stopped.

The course is recorded on a Mac. On Windows, run the commands below in Git Bash, which
comes with Git for Windows.

## For AI agents

If a person asked you to run this setup:

- Steps 1, 3a and 3b happen on github.com and are marked **(person)**. Give step 1 to the
  person word for word and wait until they're done. Ask for their GitHub user name, and
  do step 2 by command. Then give them steps 3a and 3b, and wait again.
- Then do steps 3c and 4. Stop and tell the person if a step fails. One `WARN` is fine:
  Docker isn't running (tell the person to start Docker Desktop).
- In step 4, start `npm start` in the background, check that http://localhost:4200
  loads, and leave it running.
- Don't open, read, or copy anything in `demo-sensitive/`. Its contents are fake, but the
  course treats them as secrets.
- Don't change any files in the repo, and don't start work on the tag filtering issue. The
  course does that on camera.
- Steps 5 and 6 are marked **(person)**. Give them to the person word for word, with the
  script's final checklist.

## 1. Create your own copy, with all branches (person)

The course needs both branches, `main` and `feature/tag-filtering`, so include all
branches. Make the copy **public**: free GitHub accounts can only add the course's branch
rule to public repos. All the data in it is fake.

On this repo's page, click **Use this template**, then **Create a new repository**. Turn
on **Include all branches**. Name it `globomantics-notes-demo`, pick **Public**, and click
**Create repository**.

## 2. Clone it (person or agent)

- **In the Copilot app:** In the left sidebar, click **+** next to **Sessions**. The
  menu shows **Add from GitHub**, **Add from URL**, and **Add local folder or
  repository**. Choose **Add from GitHub**, pick `<you>/globomantics-notes-demo`, and choose the folder
  it goes in (the course uses `~/_git`). Then open Terminal and `cd` into
  `<that folder>/globomantics-notes-demo`.
- **Command:** with your GitHub user name in place of `<you>`:

  ```bash
  git clone https://github.com/<you>/globomantics-notes-demo.git
  cd globomantics-notes-demo
  ```

  If you clone with the command, the Copilot app doesn't know about your clone yet. Step 6
  adds it.

## 3. Set up your copy

### 3a. Run the Set up course workflow (person)

On your copy's page on github.com, open the **Actions** tab. If it asks, click the button
to enable workflows. Click **Set up course**, then **Run workflow**, and leave **Start
over** unticked. Click **Run workflow** again in the box that opens. When the run shows a
green check (about a minute), click it. It:

- puts `feature/tag-filtering` on top of your `main`. A copy made from a template doesn't
  share history between its branches, and GitHub can't open a pull request between
  unrelated branches. The last clip opens that pull request.
- creates the course issue, "Add tag-based filtering to the notes list," and assigns it to
  you. The Copilot app's **Issues** view opens on **Assigned to me**, so this is how the
  issue shows up there.

**Check:** the run's summary says **Your course issue is #1**. If it shows another number,
use yours wherever the course says "issue #1". If the run fails because Issues are off,
turn them on (**Settings**, **General**, **Features**, **Issues**) and run it again.

### 3b. Add the branch rule (person)

The last clip needs a rule on `main`: 1 approval and the `build-and-test` check before
merging, and nobody can bypass it. On your copy's page, click **Settings**, **Rules**,
**Rulesets**. Open the **New ruleset** menu and pick **Import a ruleset**. Pick
`.github/course/protect-main-ruleset.json` from your clone, then click **Create**.

If there's no **Import a ruleset**, make it by hand: **New ruleset**, **New branch
ruleset**. Name it `Protect main`, set it to **Active**, and leave the **Bypass list**
empty. Under **Target branches**, **Add target**, then **Include default branch**. Keep
**Restrict deletions** and **Block force pushes** on. Turn on **Require a pull request
before merging** with **Required approvals** set to `1`, and **Require status checks to
pass** with the `build-and-test` check. Click **Create**.

**Check:** **Rulesets** lists **Protect main** as **Active**. If GitHub won't let you add
it, your copy is probably private on a free account: make it public
(**Settings**, **General**, **Change visibility**) and try again.

### 3c. Run the setup script

From the root of your clone:

```bash
bash .github/course/setup.sh
```

Add `--e2e` to also run the end-to-end tests (the first run downloads Chromium). It's safe
to run again. It checks your Node version, that Docker is running, and that
`feature/tag-filtering` is on top of `main` (step 3a). Then it switches your clone to an
up-to-date `main`, installs packages (`npm ci`), and runs the unit tests (37 pass).

**Check:** every line says `OK`. One `WARN` is fine to leave: Docker isn't running (step 5
starts it). Fix any other `WARN` or `FAIL`, then run the script again.

## 4. Run the app once

```bash
npm start
```

**Check:** http://localhost:4200 shows eight starter notes and the footer line "Fictional
names only. No affiliation with or endorsement by any real company." Leave it running for
the course, or stop it with Ctrl+C.

## 5. Start Docker and check the GitHub MCP server (person)

1. Start **Docker Desktop** and wait until it says it's running.
2. In the Copilot app's left sidebar, click **Customize**, then **MCP**, then
   **Installed**. The GitHub MCP server is listed and connected.
   - **Not listed?** In **Customize** > **MCP**, find the GitHub MCP server, select it,
     and follow the prompts to install it and sign in with your GitHub account.
   - **Listed but not connected?** Check that Docker is running and that the server is
     signed in with your GitHub account.

   Step 6 tries it with a real read.

## 6. Set the Copilot app's starting state (person)

1. **Add your clone:** If the app already lists **globomantics-notes-demo** under
   **Sessions** in the left sidebar, skip this. Otherwise click **+** next to
   **Sessions**, choose **Add local folder or repository**, and pick your clone's folder.
2. **Start a setup session:** Click **+** next to **Sessions** and pick
   **globomantics-notes-demo**. Leave **This computer**, and change **New worktree**
   (below the prompt box) to **Current checkout**. Do this for every session in the
   course: the sandbox settings and branches assume you work in your clone.
3. **Trust prompt:** Send the setup session any short prompt, like `hi`. The first time a
   session runs in your copy, the app asks **Trust the globomantics-notes-demo
   repository?** Pick **Always trust globomantics-notes-demo**. The course videos are
   recorded with the repo trusted. Trusting a repo lets its own configuration, hooks,
   extensions, plugins, and MCP servers run code. Tools still follow your approval
   settings. Only trust repos you know, like your own copy. If you picked **Skip for
   now**, click **Review repository trust** on the session's banner to choose again.
4. **Mode and tool permissions:** In the setup session, click the mode button at the
   bottom left of the prompt box. Under **Mode**, pick **Interactive**. Hover **Tool
   permissions** and pick **Always ask**. (The same default is in **Settings** >
   **Sessions** > **Tool permissions**, where it's called **Ask every time**.) A new
   session starts in the mode of the last session you started, so check the mode each
   time.
5. **Sandbox:** Click the gear at the bottom left (**Settings**). Under **Repositories**,
   click **globomantics-notes-demo**, then scroll to **Sandbox**. Set **Sandbox new
   sessions** off and leave the **Denied** list empty. Turn on **Outbound internet**,
   **Local network**, **Git credentials**, and **GitHub CLI credentials**.
6. **Computer use:** In **Settings**, open **Computer Use** and turn off **Enable Computer
   Use** and **Enable Browser Use**.
7. **Check the MCP server:** In the setup session, send this prompt, with your issue
   number: `Use the GitHub MCP server to read issue #1.` You should see the issue's text.
   If a card asks, pick the option that runs it once.
8. **Clear the sidebar:** Right-click the setup session in the sidebar and pick
   **Delete**, so your sidebar matches the videos.

The course turns some of these on and off on purpose. Starting from these values means
what you see matches the videos.

## Final checklist

- [ ] Your copy is public and has `main` and `feature/tag-filtering` (step 1).
- [ ] The Set up course run shows a green check, and you know your issue number (step 3a).
- [ ] Your copy has the **Protect main** rule, set to Active (step 3b).
- [ ] The setup script finished with every line `OK`, apart from the Docker `WARN`
      (step 3c).
- [ ] The app runs at http://localhost:4200 (step 4).
- [ ] Docker Desktop is running, and the GitHub MCP server is connected (step 5).
- [ ] The Copilot app lists your clone and trusts it, is set to Interactive and Always
      ask, the sandbox is off, and Computer Use is off (step 6).

## While you follow along

- **Prompts:** every prompt the course types is in [PROMPTS.md](PROMPTS.md), in clip
  order, ready to copy.
- **Every setting change happens on camera,** in the clip that needs it. Nothing changes
  between clips. In order: 1.2 switches to Plan, 1.4 to Interactive, and 1.5 tries
  Assisted and goes back to Always ask. 2.1 denies `demo-sensitive`, turns off the
  internet and both credentials, and turns on Sandbox new sessions. 2.3 turns the
  internet and credentials back on, and the sandbox stays on for the rest of the course.
- **Each new session:** check **Current checkout** below the prompt box and
  **Interactive** on the mode button before your first prompt.
- **Coming back another day:** start Docker Desktop first. Your sessions and the app's
  settings stay where the last clip left them, so pick up at the next clip.
- **Your names:** where the course says "issue #1" or shows a folder like
  `~/_git/globomantics-notes-demo`, use your issue number and the folder your clone is in.
- **Keep two sessions:** the one from clip 1.1 (clip 2.2 points back at it), and the one
  you start in clip 1.2 and use through 1.5 (Module 3 picks it up again in clip 3.1).
  Don't delete them.
- **Before clip 3.3:** clip 3.2 ends with `git status` saying `working tree clean`. If
  yours lists files, use the extra 3.2 prompt in PROMPTS.md first, or the branch switch
  in 3.3 fails.
- **Don't start over mid-course:** `setup.sh --reset` deletes the `tag-filtering` branch
  you commit in clip 1.5, and Module 3 builds on it. Save it for the end.
- **The prepared branch is already there:** clip 3.3 switches to `feature/tag-filtering`.
  Step 3a put it on top of your `main`, so there's nothing to build.
- **Copilot varies from run to run:** its wording, the number of approval cards, and
  whether it edits files with a script or its own edit tool can differ from the video.
  Read each card and carry on. If clip 1.1's "I own this repo" prompt is refused, start a
  new session (Current checkout, Interactive), send both 1.1 prompts again, and delete the
  session that refused. Keep the one that read the file; clip 2.2 points back at it. If a **Review plan** card appears right after _Implement
  the plan._ in 1.4, pick **A) Approve and implement this plan**, then **Continue**. If a
  **Run outside the sandbox?** prompt appears in 2.2, click **Cancel**. On any card, pick
  the option that runs it once, never an **Always allow** option.
- **Browser tab:** clip 1.1 switches to your copy's **Code** page on github.com, and clip
  2.5 to `.github/copilot-instructions.md` there. Open your copy in a browser tab before
  clip 1.1.
- **GitHub may ask for your password** before showing the token page in clip 2.4. That's
  normal, and it isn't in the video.
- **The last pull request stays blocked:** clip 3.5 opens a pull request that needs
  someone else's approval, so you can't merge it. That's the point. Run the reset below
  when you're done.

## Start over

To go back to the clean course start at any point:

1. **On github.com (person):** run the **Set up course** workflow again (step 3a), and
   tick **Start over** this time. It closes open pull requests and deletes every branch
   except `main` and `feature/tag-filtering`. It moves `feature/tag-filtering` back to its
   prepared commit. It never changes `main`.
2. **In your clone:** when the run shows a green check, run this from the root of your
   clone:

   ```bash
   bash .github/course/setup.sh --reset
   ```

   It asks you to type `yes` first, because it discards work. It discards uncommitted
   changes and untracked files, deletes local branches except `main` and
   `feature/tag-filtering`, and resets both of those to match GitHub. Then it runs the
   usual setup checks.

It prints three things it can't reset: delete old sessions in the Copilot app, set Tool
permissions and the sandbox back (step 6), and click **Reset sample notes** in the app.
