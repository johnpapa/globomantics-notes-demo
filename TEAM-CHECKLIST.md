# A starting point for your team

These are the ideas from the course **Applying Governance and Security in GitHub
Copilot**, on one page. It's a starting point, not a standard. Every team is different, so
copy it, keep what fits yours, change what doesn't, and drop the rest. The first two parts
are things you can do yourself. The third is a list of things to talk over with your
admin. Each line links to the GitHub docs page behind it.

## You, in the GitHub Copilot app

- [ ] **Deny your secret folders in the sandbox, and turn on Sandbox new sessions.** Keys, `.env` files, customer data. ([Configuring local sandbox settings](https://docs.github.com/en/copilot/how-tos/cloud-and-local-sandboxes/configuring-local-sandbox-settings))
- [ ] **Start with outbound internet and credentials off.** Turn each one on only when a task needs it. ([About cloud and local sandboxes](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/about-cloud-and-local-sandboxes))
- [ ] **Set up the sandbox before you start work.** It covers new sessions. For a session that's already open, type `/sandbox on`. ([Using local sandboxing](https://docs.github.com/en/copilot/how-tos/cloud-and-local-sandboxes/using-local-sandboxing))
- [ ] **Plan first on anything that matters, and read the plan.** ([Working with agent sessions](https://docs.github.com/en/copilot/how-tos/github-copilot-app/agent-sessions))
- [ ] **Read every approval card. Run it once, and think hard before Always allow.** ([Allowing safe commands](https://docs.github.com/en/copilot/concepts/customizations/allowing-safe-commands))
- [ ] **Keep Autopilot with Approve all for clear jobs inside a sandbox.** ([Autopilot](https://docs.github.com/en/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/autopilot))
- [ ] **Give each MCP server a fine-grained token for only the repos and permissions it needs.** ([Managing your personal access tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens))
- [ ] **If a secret lands in a chat or a commit, treat it as leaked.** Make a new key, and delete the session. ([About session data](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/session-data))
- [ ] **Review the code yourself.** Passing tests and `/security-review` are a first check, not proof. ([Using /security-review](https://docs.github.com/en/copilot/how-tos/github-copilot-app/agent-sessions#using-security-review-in-app-sessions))

## Your repo, shared with everyone who clones it

- [ ] **Instructions to guide Copilot:** `.github/copilot-instructions.md` or `AGENTS.md`. They guide. They don't enforce. ([Custom instructions](https://docs.github.com/en/copilot/concepts/prompting-and-context/custom-instructions))
- [ ] **A hook to deny what the team never wants:** a `preToolUse` hook in `.github/hooks/`. It checks the text of a request, so pair it with the sandbox. ([About hooks](https://docs.github.com/en/copilot/concepts/customizations/hooks), [Hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference))

## Talk over with your admin

- [ ] **Require the sandbox, and block running outside it.** ([Enterprise managed settings](https://docs.github.com/en/copilot/reference/enterprise-administrators/enterprise-managed-settings))
- [ ] **Turn off Approve all for everyone,** and Assisted too if your team needs that. ([Enterprise managed settings](https://docs.github.com/en/copilot/reference/enterprise-administrators/enterprise-managed-settings))
- [ ] **Set deny rules nobody can override.** Deny beats ask, and ask beats allow. ([Enterprise managed settings](https://docs.github.com/en/copilot/reference/enterprise-administrators/enterprise-managed-settings))
- [ ] **Protect main:** a required review and required status checks, with an empty bypass list. ([About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets))
- [ ] **Content exclusion for files Copilot should never use.** It needs Copilot Business or Enterprise, and GitHub says it isn't a security boundary, so keep the sandbox too. ([Content exclusion](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/content-exclusion))
- [ ] **A record of what Copilot does.** The audit log covers what happens on GitHub, not local prompts. Hooks can send those events to your own logs. ([Reviewing audit logs](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-enterprise/review-audit-logs))
- [ ] **Decide whether local sessions sync to the cloud.** That's the "Store local sessions in the Cloud" policy. ([About session data](https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/session-data))

## Then test it

Before you rely on a boundary, try to get past it, the way the course does: ask Copilot
to run something that reads the folder you denied, and check that it's blocked.

Checked against GitHub's docs in December 2026. The app changes often, so follow the
links if something looks different.
