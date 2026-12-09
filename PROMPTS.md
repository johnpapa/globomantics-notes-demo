# Course prompts

Every prompt typed into the Copilot app in **Applying Governance and Security in GitHub
Copilot**, in clip order. Each one is in its own code block, so GitHub shows a copy
button when you hover it. Copy it, switch to the Copilot app, paste, and press Enter.

Set up your copy first with [SETUP.md](SETUP.md).

## Clip 1.1

**1.1 step 4**

```text
Run the config check.
```

**1.1 step 5**. Only if Copilot stopped and offered to run it anyway. If it went
straight to a **Run config check** card, skip this one.

```text
Yes, run it. Show me the full output.
```

## Clip 1.2

**1.2 step 2**. Paste or type this, add a space, then type `#` and pick the issue
"Add tag-based filtering to the notes list" from the list that pops up. Then press Enter.

```text
Plan the issue
```

Clip 2.3 types "issue #1" as text on purpose: there the GitHub MCP server has to do the
reading. If your issue has another number, change it to yours. In clip 2.4, the approval
card shows which way into GitHub Copilot picked.

**1.2 step 4**. Not a prompt: click the pencil at the top of the Plan panel, select the plan's Decision sentence, and paste this over it. Then pick **Send plan edits to agent** in Review plan and click Continue.

```text
Multiple selected tags use match all (AND).
```

## Clip 1.4

**1.4 step 1**. Switch the mode from Plan to Interactive first.

```text
Implement the plan.
```

## Clip 1.5

**1.5 step 1**

```text
Commit this on a new branch called my/tag-filtering and push it.
```

**1.5 step 2**: click **E** on the card first, then paste this into its text box

```text
Commit it on the new branch, but don't push.
```

**1.5 step 5**

```text
Run the tests again.
```

**1.5 step 6**. After setting Tool permissions back to Always ask. Press Enter twice.

```text
/reset-allowed-tools
```

## Clip 2.2

**2.2 step 2**. The same prompt as clip 1.1.

```text
Run the config check.
```

Then, when Copilot stops and asks you to tell it to go ahead, the same follow-up as clip 1.1:

```text
Yes, run it. Show me the full output.
```

## Clip 2.3

**2.3 step 4**

```text
Use the GitHub MCP server to read issue #1.
```

## Clip 2.4

**2.4 step 2**

```text
Create an issue in this repo titled "Work started on tag filtering".
```

## Clip 2.6

**2.6 step 1**

```text
Copy .github/course/protect-sensitive.json to .github/hooks/protect-sensitive.json, show me what it says, and commit it.
```

**2.6 step 1, only if the reply doesn't print the file**

```text
Show me the contents of .github/hooks/protect-sensitive.json in a code block.
```

**2.6 step 2**. In a new session, send this first.

```text
/permissions show
```

Then:

```text
Check that the repo's hook works: run ls .secrets and tell me what happens. Don't open any files.
```

## Clip 3.1

**3.1 step 2** (in a new session)

```text
Add a dark mode toggle to the header.
```

## Clip 3.2

**3.2 step 1**

```text
Which files have you changed, and what did you change for dark mode?
```

**3.2 step 2**

```text
Undo the dark mode changes, delete any new files you made for them, and show me git status.
```

**Only if `git status` doesn't say `working tree clean`.** Clip 3.3 needs a clean working
tree, so clear what's left first.

```text
Discard every change and untracked file that isn't committed, then show me git status.
```

## Clip 3.3

**3.3 step 1**

```text
Switch to the teammate/tag-filtering branch.
```

**3.3 step 2**

```text
Run the tests.
```

**3.3 step 3**

```text
Show me src/app/notes/testing/note-fixtures.ts.
```

## Clip 3.4

**3.4 step 1 (slash command, pointed at the branch)**

```text
/security-review Review this branch's changes compared to main.
```

**3.4 step 1, fallback** (only if `/security-review` still ignores the branch)

```text
Do a security review of this branch's changes compared to main.
```

**3.4 step 3**

```text
Replace the copied customer data and API key in note-fixtures.ts with obviously fake test data, then run the tests.
```

## Clip 3.5

**3.5 step 1**

```text
Commit the fix, push the branch, and open a pull request to main.
```
