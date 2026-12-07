# Modes and tool permissions cheat sheet

The GitHub Copilot app has two separate settings, both behind the mode button below the
prompt box.

- **Tool permissions decide which actions need your OK.**
- **Mode decides whether Copilot waits for that OK, or moves on without it.**

| Setting | Option | What it does |
| --- | --- | --- |
| Mode | **Plan** | Reads your code and writes a plan. It changes nothing until you approve the plan. |
| Mode | **Interactive** | Does what you asked, then comes back to you. It doesn't add any approval cards of its own. |
| Mode | **Autopilot** | Keeps going until it thinks it's done. It never waits for a card: anything that would ask is denied, and Copilot tries another way. |
| Tool permission | **Always ask** | Every action that changes something or runs a command needs your OK. |
| Tool permission | **Assisted** | A separate reviewer model approves the actions it judges safe. If it isn't sure, the action needs your OK. |
| Tool permission | **Approve all** | Nothing asks. Every action still shows up in the chat, after the fact. |

Reading never asks, whatever you pick. Reading or searching files, and read-only commands
like `cat` or `ls`, run without a card. A script such as `npm run check-config` asks,
because Copilot can't tell what a script will do.

## Three actions, nine pairings

The three actions are: **edit a file**, **run an npm script** (like `npm test`), and
**fetch a URL**.

| Mode | Tool permission | What happens to each of the three actions |
| --- | --- | --- |
| Plan | Always ask | Nothing runs while it plans. After you approve the plan, each action shows a card. |
| Plan | Assisted | Nothing runs while it plans. After you approve, the reviewer model runs the ones it judges safe, and the rest show a card. |
| Plan | Approve all | Nothing runs while it plans. After you approve, all three just run. The plan was your only checkpoint. |
| Interactive | Always ask | Each action shows a card and waits for you. **This is the course's setup.** |
| Interactive | Assisted | The reviewer model runs the ones it judges safe. The rest show a card and wait for you. |
| Interactive | Approve all | All three run without a card. Copilot stops when your request is done and tells you what happened, like a failing test. |
| Autopilot | Always ask | No cards. All three are denied, Copilot tries other ways, and it ends with a list of what it couldn't do. Not much gets done, and reading still runs without asking. |
| Autopilot | Assisted | The reviewer model runs the ones it judges safe. The rest are denied, not asked. |
| Autopilot | Approve all | All three run, and Copilot keeps going on its own: more edits, more reruns, maybe files you never mentioned. **The riskiest pairing.** Use a sandbox. |

With Approve all, mode is the only thing deciding when you get back in the loop.

Source: GitHub Docs, "Working with agent sessions" and "Allowing safe commands to run
without manual approval" (checked December 2026). The app changes often, so check the docs
if something looks different.
