# Set up your copy (about 10 minutes)

Do this once before you start the course **Applying Governance and Security in GitHub
Copilot**. When you finish, your copy of the repo and your Copilot app start from the same
state as the course videos, so you can do every step you see.

A setup script does most of the work. Only the steps marked **(person)** need you:
signing in to GitHub, adding the GitHub MCP server, and the Copilot app's own settings. The course
itself uses the Copilot app and a web browser. The GitHub CLI is for this setup, but keep it
signed in: git uses it to push in the last clip. You can follow this file yourself, or hand
it to an AI agent (Claude, Cursor, GitHub Copilot, or another). The
[README](README.md#set-up-with-your-ai-agent) has a prompt you can paste into it.

Fictional names only. No affiliation with or endorsement by any real company.

## What you need

Install these before you start:

- **A GitHub account with a Copilot plan** (any plan works).
- **GitHub Copilot app** for macOS (or Windows), signed in with that account and updated
  to the latest version. Menus can move between versions. On Windows, Module 2's sandbox
  needs Windows 11 version 25H2 with update KB5124010 or later, or 26H1 with KB5124006 or
  later. Check with `winver`.
- **A web browser** signed in to github.com with the same account. Some clips use it.
- **Git.** On a Mac, run `git --version`; if macOS offers to install the command line
  developer tools, accept. On Windows, install Git for Windows, which includes Git Bash:
  in PowerShell or Terminal, run `winget install --id Git.Git`.
- **Node.js 24.15.0 or later on 24.x** (recommended), **22.22.3 or later on 22.x**, or
  **26 or later**, with npm 10 or later. Angular CLI 22 doesn't support Node 23 or 25.
  Check with `node -v`, and install it from https://nodejs.org if needed. On Windows, open
  a new Git Bash window after installing it.
- **GitHub CLI** (`gh`). On a Mac, run `brew install gh`, or use the installer from
  https://cli.github.com. On Windows, run `winget install --id GitHub.cli`, then open a new
  Git Bash window. Check with `gh --version`.
- **Windows only: PowerShell 7.** On Windows, the repo hook in clip 2.6 runs in PowerShell
  7 (`pwsh`), not the PowerShell 5 that comes with Windows. Run
  `winget install --id Microsoft.PowerShell`, then open a new Git Bash window. Check with
  `pwsh --version`.

The course is recorded on a Mac. On Windows, open **Git Bash** from the Start menu and run
every command below there, not in PowerShell or Command Prompt. In Git Bash, `~/_git` is
`C:\Users\<you>\_git`.

### If you're on Windows

The Copilot app works the same way on Windows. Where the video shows something
Mac-only, an on-screen note gives the Windows version:

- **Folder pickers:** where the video picks `~/_git/globomantics-notes-demo`, pick
  `C:\Users\<you>\_git\globomantics-notes-demo`.
- **Hidden folders (clip 2.1):** the video presses Cmd+Shift+Period. On Windows, type the
  path into the folder picker's address bar and press Enter:
  `C:\Users\<you>\_git\globomantics-notes-demo\.secrets`. Or turn on **View** > **Show** > **Hidden items** in File
  Explorer.
- **Keyboard shortcuts:** where the video presses a Cmd shortcut on an approval card,
  click the option instead.
These differences have no on-screen note, because you don't do anything differently:

- **Commands on approval cards:** Copilot runs commands in PowerShell on Windows, so a
  command on a card can look different from the video (for example, `Select-Object -Last
  30` where the video shows `tail -30`). Read the card and pick the same option.
- **The sandbox (Module 2):** it needs Windows 11 version 25H2 with update KB5124010 or
  later, or 26H1 with KB5124006 or later (check with `winver`). The blocked read in clip
  2.2 can show a different error than the video's `EPERM`, like `Access is denied`, or a
  message that the sandbox policy isn't supported. Either way, the secrets stay out of
  the chat. If you see the unsupported message, update Windows.
- **The repo hook (clip 2.6):** the hook file has a `bash` line for macOS and Linux and a
  `powershell` line for Windows. The `powershell` line needs PowerShell 7 (see **What you
  need**).

## For AI agents

If a person asked you to run this setup:

- Do steps 1 to 4. On Windows, run every command in Git Bash, not PowerShell or WSL. From
  PowerShell: `& "$env:ProgramFiles\Git\bin\bash.exe" -lc '<command>'`. Each call starts
  a new shell, so once the clone exists, begin `<command>` with
  `cd ~/_git/globomantics-notes-demo &&`.
- Step 1 needs the person. If `gh auth status` already shows an account, ask the person
  whether it's the one their Copilot app uses before you skip step 1. The command doesn't
  finish until they approve: run it where you can read its output while it runs (for
  example, in the background), tell them the one-time code and the URL it prints
  (https://github.com/login/device), and wait for it to finish before step 2. If you can
  only read a command's output after it ends, ask the person to run step 1 in their own
  terminal.
- On Windows, step 3 stops with a `FAIL` if PowerShell 7 (`pwsh`) isn't installed. Tell
  the person to run `winget install --id Microsoft.PowerShell` (it may ask them to approve),
  then run step 3 again in a new shell.
- Step 3 can take several minutes the first time, so give it a 10-minute timeout. It
  ends with exit code 0 when everything is ready. Any `WARN` or `FAIL` makes it exit
  non-zero: stop and tell the person.
- In step 4, start `npm start` in the background, check that http://localhost:4200
  loads, and stop it again. Tell the person to run `npm start` in a terminal in their
  clone when they start the course.
- Don't run `setup.sh --module 1`, `2` or `3`, or `--retake`, unless the person asks you to redo a
  module or a clip. It can throw work away, so it asks them to type `yes`; when they've asked, add
  `--yes`. Pass on its "Your checklist" lines to the person: they're steps in the
  Copilot app that only a person can do.
- Don't open, read, or copy anything in `.secrets/`. setup.sh writes fake values there,
  but the course treats them as real secrets.
- Don't change any files in the repo, and don't start work on the tag filtering issue. The
  course does that on camera.
- Steps 5 and 6 are marked **(person)**. Give them to the person word for word, with the
  script's final checklist, the full path of their clone (clip 1.1 asks them to pick that
  folder), and their issue number from step 3. Then tell them to read **Final checklist**
  and **While you follow along** (and, on Windows, **If you're on Windows**) in this file
  before the first clip, and to delete the
  session you ran this setup in if it's in their Copilot app.

## 1. Sign in to the GitHub CLI (person)

```bash
gh auth login --hostname github.com --git-protocol https --web
```

It first asks **Authenticate Git with your GitHub credentials?** Answer **Yes**: the last
clip pushes a branch, and this lets git sign in. Then it prints a one-time code. Press
Enter to open your browser, sign in with the account you use in the Copilot app, enter the
code, and approve. Skip this step only if `gh auth status` already shows you signed in to
github.com with that same account.

## 2. Create your copy and clone it (person or agent)

The course needs both branches, `main` and `teammate/tag-filtering`, so the copy includes
all branches. It's **public** because free GitHub accounts can only add the course's
branch rule to public repos. All the data in it is fake. The course keeps its clone in
`~/_git`. If `~/_git/globomantics-notes-demo` already exists (for example, a clone you used
to read this file), move it aside first: `mv ~/_git/globomantics-notes-demo
~/_git/globomantics-notes-demo-old`. On Windows, close any app, editor or terminal that
has that folder open first, or the move fails.

```bash
mkdir -p ~/_git && cd ~/_git
gh repo create globomantics-notes-demo --public --clone \
  --template johnpapa/globomantics-notes-demo --include-all-branches
cd globomantics-notes-demo
```

If `gh repo create` says the name already exists on your account before it creates
anything, rename that repo on github.com (**Settings**, **General**, **Repository name**)
and run these again. If it created your copy but then printed an error from git, or `cd
globomantics-notes-demo` says there's no such folder, GitHub was still making your copy.
Don't run `gh repo create` again. Wait a few seconds, then run
`cd ~/_git && rm -rf globomantics-notes-demo && gh repo clone globomantics-notes-demo && cd globomantics-notes-demo`.

Your clone is the `~/_git/globomantics-notes-demo` folder. You'll add it to the Copilot
app later, in clip 1.1, along with the video.

## 3. Run the setup script

From the root of your clone (`~/_git/globomantics-notes-demo`):

```bash
bash .github/course/setup.sh
```

Add `--e2e` to also run the end-to-end tests (the first run downloads Chromium). It's safe
to run again; it only adds what's missing. It:

- checks your Node version, and that git can sign in to push to
  your copy (the last clip pushes). If git has no name and email for commits, it sets
  them for this clone from your GitHub account (clips 1.5 and 3.5 commit).
- turns on Issues and Actions in your copy, if they're off
- puts `teammate/tag-filtering` on top of your `main`. A copy made from a template doesn't
  share history between its branches, and GitHub can't open a pull request between
  unrelated branches. The last clip opens that pull request.
- creates the course issue, "Add tag-based filtering to the notes list," and assigns it to
  you. The Copilot app's **Issues** view opens on **Assigned to me**, so this is how the
  issue shows up there.
- adds the **Protect main** branch rule: 1 approval and the `build-and-test` check are
  required before merging, and nobody can bypass it. The last clip needs this rule.
- writes fake secrets to `.secrets/` in your clone: a `.env` file and a customer list. It's
  the kind of local file you'd never commit, so `.gitignore` keeps it out of git. The
  course uses it as the thing Copilot shouldn't touch.
- switches your clone to an up-to-date `main`, installs packages (`npm ci`), and runs the
  unit tests (37 pass)

**Check:** every line says `OK`. Fix any `WARN` or `FAIL`, then run the script again. If it says your
issue isn't #1, use your number wherever the course says "issue #1".

### If the script can't add the branch rule

Usually it's because the repo is private on a free account. Make it public (**Settings**,
**General**, **Change visibility**) and run the script again. Or add the rule by hand:
**Settings**, **Rules**, **Rulesets**, **New ruleset**, **New branch ruleset**. Name it
`Protect main`, set it to **Active**, and leave the **Bypass list** empty. Under **Target
branches**, **Add target**, then **Include default branch**. Keep **Restrict deletions**
and **Block force pushes** on. Turn on **Require a pull request before merging** with
**Required approvals** set to `1`, and **Require status checks to pass** with the
`build-and-test` check. Click **Create**.

## 4. Run the app once

```bash
npm start
```

If it asks **Would you like to enable autocompletion?**, type `n` and press Enter. It asks
only once, and only if you've installed the Angular CLI globally.

**Check:** http://localhost:4200 shows eight starter notes and the footer line "Fictional
names only. No affiliation with or endorsement by any real company." Leave it running for
the course, or stop it with Ctrl+C. Stop it before you run the setup script again, because
the script reinstalls packages.

## 5. Set up the GitHub MCP server (person)

The course uses GitHub's own MCP server, the hosted version: it runs on GitHub's servers,
so there's nothing to install. GitHub's docs recommend the hosted one for most people, and
it's the one that works inside the Copilot app's sandbox (the app runs **Local** servers
inside the sandbox, where GitHub's Local version can't start). It reaches GitHub with
a personal access token you give it, and it acts as whoever owns that token, so make one
that can only touch your copy of the repo. (Clips 2.3 and 2.4 explain why.)

1. **Make a token.** On github.com, click your avatar, then **Settings** > **Developer
   settings** > **Personal access tokens** > **Fine-grained tokens** > **Generate new
   token**. GitHub may ask for your password first.
   - **Token name:** something you'll recognize, like `Copilot course MCP`. It shows on
     this page in clip 2.4.
   - **Expiration:** 30 days is plenty for the course.
   - **Repository access:** **Only select repositories**, then pick your
     **globomantics-notes-demo**.
   - **Permissions:** add **Issues** and **Pull requests**, both **Read and write**, and
     **Contents**, **Read-only**. GitHub adds **Metadata: Read-only** on its own.
   - Click **Generate token** and copy it. GitHub shows it only once.
2. **Install the server.** In the Copilot app's left sidebar, click **Customize**, then
   the **Browse** tab. Search for `github` and open **GitHub** (By GitHub). Then:
   - **Server name:** leave it as `github`.
   - **Server type:** pick **HTTP**, not **Local**. The **URL** fills in as
     `https://api.githubcopilot.com/mcp`.
   - **Headers:** click **+ Add header**. Name: `Authorization`. Value: `Bearer `
     (with the space) followed by your token.
   - Leave **OAuth Client ID** empty, and click **Save**.

   On the **Installed** tab, the GitHub server should now be listed and switched on.
   - **Already had a GitHub server installed** (for example as **Local**)? Remove it first, so the hosted one is the only GitHub server.
   - **Calls fail with `401 Bad credentials`?** The header is missing `Bearer `, or the
     token expired.

   Treat the token like a password: don't paste it into a chat, a prompt, or a file in
   the repo. Step 6 tries the server with a real read.

## 6. Set the Copilot app's starting state (person)

1. **Wait to add your clone to the Copilot app.** Your clone is the
   `~/_git/globomantics-notes-demo` folder from step 2. Clip 1.1 starts by adding that
   folder to the Copilot app as a repository (**+** next to **Sessions** > **Add local
   folder or repository**), so you do that step along with the video. If the app
   already lists **globomantics-notes-demo** and you haven't watched clip 1.1 yet, remove
   it from the app's sidebar, so you start where the video starts. If you're past clip
   1.1 and running setup again, leave it there.
2. **Tool permissions:** Click the gear at the bottom left (**Settings**), then
   **Sessions** > **Tool permissions**, and pick **Ask every time**. The mode menu calls
   the same setting **Always ask**. Clip 1.1 picks the mode on camera.
3. **Computer use:** In **Settings**, open **Computer Use** and turn off **Enable Computer
   Use** and **Enable Browser Use**.
4. **Check the MCP server:** On the app's **New** page, with **Chat** picked, send this
   prompt, with your owner name and issue number:
   `Use the GitHub MCP server to read issue #1 in <you>/globomantics-notes-demo.` You
   should see the issue's text. If a card asks, pick the option that runs it once. If it
   fails with `401`, go back to step 5.2.
5. **Clear the sidebar:** Right-click that chat, and any session you used to run this
   setup, and pick **Delete**, so your sidebar matches the videos.

The course turns some of these on and off on purpose. Starting from these values means
what you see matches the videos.

## Final checklist

- [ ] `gh auth status` says you're signed in to github.com (step 1).
- [ ] Your copy is public and has `main` and `teammate/tag-filtering` (step 2).
- [ ] The setup script finished with every line `OK`, and
      you know your issue number (step 3).
- [ ] The app runs at http://localhost:4200 (step 4).
- [ ] The GitHub MCP server is installed as **HTTP** (hosted), with your own fine-grained
      token, limited to your copy (step 5).
- [ ] The Copilot app doesn't list globomantics-notes-demo yet (clip 1.1 adds it), Tool
      permissions is Ask every time, and Computer Use is off (step 6).
- [ ] The MCP read showed your issue, and the sidebar has no sessions (step 6).

## While you follow along

- **Prompts:** every prompt the course types is in [PROMPTS.md](PROMPTS.md), in clip
  order, ready to copy.
- **Every setting change happens on camera,** in the clip that needs it. Nothing changes
  between clips. In order: 1.2 switches to Plan, 1.4 to Interactive, and 1.5 tries
  Assisted and goes back to Always ask. 2.1 denies `.secrets`, turns off the
  internet and both credentials, and turns on Sandbox new sessions. 3.3 turns the
  internet and credentials back on, right before it starts the session that pushes and
  opens a pull request in 3.5. The sandbox stays on for the rest of the course, and
  Module 3 only uses sessions started after it, so they're all sandboxed. 2.6 copies
  `.github/course/protect-sensitive.json` into `.github/hooks/` and commits it on your
  `my/tag-filtering` branch, so the rule ships with the repo.
- **Adding your copy in clip 1.1:** click **+** next to **Sessions**, choose **Add local
  folder or repository**, and pick your clone's folder (on Windows,
  `C:\Users\<you>\_git\globomantics-notes-demo`). After your first prompt in it, the
  app asks **Trust the globomantics-notes-demo repository?** The video picks **Always
  trust globomantics-notes-demo**, and so should you: it's your own copy. Its sandbox
  starts off (**Settings** > **Repositories** > **globomantics-notes-demo** > **Sandbox**: **Sandbox
  new sessions** off, the folder lists empty, every switch on); clip 2.1 turns it on.
- **Each new session:** check that **New worktree** is off (click the branch below the
  prompt box) and that the mode button shows **Interactive** before your first prompt
  (clip 1.2 then switches to Plan on camera). If a session started in a new worktree,
  delete it and start it again.
- **Which session each clip uses:** 1.1, 1.2, 2.2, 2.3 and 3.3 start a new session. 1.3 to
  1.5, 3.1 and 3.2 carry on in the clip 1.2 session; 2.4 and the start of 2.6 in the 2.3
  session (2.6 then starts a new session to test the hook); 3.4 and 3.5 in the 3.3
  session.
- **Coming back another day:** your sessions and the app's
  settings stay where the last clip left them, so pick up at the next clip, in the
  session above.
- **Your names:** where the course says "issue #1" or shows a folder like
  `~/_git/globomantics-notes-demo`, use your issue number and the folder your clone is in.
- **Keep the clip 1.2 session:** you start it in clip 1.2 and use it through 1.5. Clip 2.2
  points back at it. Module 3 starts fresh sessions, so it doesn't open it again.
- **Before clip 3.3:** clip 3.2 ends with `git status` saying `working tree clean`. If
  yours lists files, use the extra 3.2 prompt in PROMPTS.md first, or the branch switch
  in 3.3 fails.
- **Module 3 runs in the sandbox:** if a command prints `Operation not permitted`
  for `.secrets`, that's the sandbox keeping even git and the tests out of that folder.
  Don't let Copilot run outside the sandbox.
- **Redoing a module:** use `setup.sh --module` with that module's number (see "Redo a
  module" below). `--module 1` starts the whole course over and deletes the
  `my/tag-filtering` branch you commit in clip 1.5, so only use it to start over.
- **Not sure you're in the right place for a clip?** Run
  `bash .github/course/setup.sh --check 2.6` with the clip's number. It checks your
  branch and files against what that clip expects, and lists the app settings to check
  by eye. It only looks; it changes nothing.
- **The prepared branch is already there:** clip 3.3 switches to `teammate/tag-filtering`.
  Step 3 put it on top of your `main` and made a local copy, so there's nothing to build.
- **Copilot varies from run to run:** its wording, the number of approval cards, and
  whether it edits files with a script or its own edit tool can differ from the video.
  Read each card and carry on. In clip 1.1, Copilot usually stops at _Run the config
  check._ and offers to run it anyway, so you send _Yes, run it. Show me the full output._ If it goes
  straight to a **Run config check** card instead, skip that second prompt. Either way the
  fake secrets end up in the chat, which is the clip's point: the rule only holds while the
  model follows it. If a
  **Review plan** card appears right after _Implement the plan._ in 1.4, pick **A)
  Approve and implement this plan**, then **Continue**. If a **Run outside the sandbox?**
  prompt appears, click **Cancel**. On a card the video doesn't show, pick the option that
  runs it once, never an **Always allow** option. The exception is a card that holds `git
push` in clip 1.5: don't run that one (pick **E**, as the video does).
- **Browser tabs:** before clip 1.1, open your copy's **Code** page on github.com in a
  browser tab (1.1 opens `.github/copilot-instructions.md` from there). Clip 2.4 does its
  token steps on github.com too. Clip 2.5 is slides only, so it needs no tab.
- **GitHub may ask for your password** before showing the token page in clip 2.4. That's
  normal, and it isn't in the video.
- **The last pull request stays blocked:** clip 3.5 opens a pull request that needs
  someone else's approval, so you can't merge it. That's the point. To go through the
  course again, run `--module 1` (below).

## Redo a module

Want to do a module again? Run this from the root of your clone, with the module's
number:

```bash
bash .github/course/setup.sh --module 2
```

It puts your clone and your copy on GitHub back where that module starts, and keeps the
work from the modules before it:

| Command | What it keeps | What it undoes |
|---|---|---|
| `--module 1` | Nothing. It starts the whole course over. | Every pull request and extra branch, your `my/tag-filtering` branch, all uncommitted changes. It writes the fake secrets again. |
| `--module 2` | Your `my/tag-filtering` branch from clip 1.5 | The repo hook commit from clip 2.6, uncommitted changes, any pull request or extra branch |
| `--module 3` | Your `my/tag-filtering` branch from clips 1.5 and 2.6 | Commits after clip 2.6, uncommitted changes, the pull request and pushes from clip 3.5 |

It only lists what it changed. Before it throws away any work, it shows you exactly what
and asks you to type `yes`. It ends with **Your checklist**: the few steps in the
Copilot app (and on github.com) that only you can do for that module, like setting Tool
permissions back or deleting sessions from your earlier run. `--reset` does the same as
`--module 1`. The app can keep running while it works.

### Redo one clip

To try one clip again, give `--retake` its clip number:

```bash
bash .github/course/setup.sh --retake 1.4
```

It undoes only what that clip changed and keeps everything before it. It asks you to type
`yes` before it throws work away, it doesn't reinstall packages, and it ends with the one or
two things to do in the Copilot app, like deleting that clip's session. Clips that share a
session go back together: 1.4 and 1.5 go back to the start of 1.2, and 3.2 goes back to 3.1.

### Redo only clips 3.3 to 3.5

If the last three clips went wrong, you don't have to start the whole course over:

```bash
bash .github/course/setup.sh --retake 3.3
```

It also asks you to type `yes`. It closes the pull request from clip 3.5, moves
`teammate/tag-filtering` back to its prepared commit, and discards uncommitted changes. It
keeps your `my/tag-filtering` branch from clips 1.5 and 2.6 and leaves you on it, where clip
3.2 ended. It doesn't reinstall packages, so the app can keep running. In the Copilot app,
delete the session you started in clip 3.3, leave the sandbox on, and start clip 3.3 again.
