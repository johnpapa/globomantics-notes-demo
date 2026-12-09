#!/usr/bin/env bash
# Sets up your clone of globomantics-notes-demo for the course, and checks it.
#
# Run it from the root of your clone:   bash .github/course/setup.sh
# Add --e2e to also run the Playwright end-to-end tests.
# Add --module 1, 2 or 3 to put your clone where that module starts, so you can do
# it again. It keeps the work from earlier modules, changes only what that module
# needs, and ends with a short checklist for the Copilot app. --reset is the same
# as --module 1 (start the course over). Both ask you to type yes before they throw
# work away; add --yes to skip that question.
# Add --retake and a clip number, like --retake 1.4, to go back to where that clip
# starts and try it again. It undoes only that clip's work, keeps everything before
# it, and doesn't reinstall packages. Clips that share a session go back together:
# 1.4 and 1.5 to the start of 1.2, 3.2 to 3.1, and 3.4 and 3.5 to 3.3. It asks you
# to type yes before it throws work away, too.
# Add --check and a clip number, like --check 3.3, to check that your clone is
# where that clip expects it to be. It only looks; it changes nothing.
#
# It's safe to run more than once. It only adds what's missing, and it never
# changes a branch rule that already exists. It needs git, Node, npm, and the
# GitHub CLI (gh) signed in as the owner of the repo. The GitHub side (branch,
# issue, branch rule) is in setup-github.sh, which this runs.
#
# The steps a person has to do (the GitHub MCP server and the Copilot app's
# settings) are printed at the end.

set -uo pipefail

RUN_E2E=false
MODULE=
ASSUME_YES=false
RETAKE=
CHECK=
while [ $# -gt 0 ]; do
  case "$1" in
    --e2e) RUN_E2E=true ;;
    --reset) MODULE=1 ;;
    --module) MODULE=${2:-none}; [ $# -gt 1 ] && shift ;;
    --module=*) MODULE=${1#--module=} ;;
    --yes) ASSUME_YES=true ;;
    --retake) RETAKE=${2:-none}; [ $# -gt 1 ] && shift ;;
    --retake=*) RETAKE=${1#--retake=} ;;
    --check) CHECK=${2:-none}; [ $# -gt 1 ] && shift ;;
    --check=*) CHECK=${1#--check=} ;;
    *) echo "Unknown option: $1 (use --e2e, --module 1|2|3, --reset, --retake <clip>, --check <clip>, and/or --yes)"; exit 1 ;;
  esac
  shift
done
if [ -n "$CHECK" ]; then
  exec bash "$(dirname "$0")/check-clip.sh" "$CHECK"
fi
if [ -n "$MODULE" ]; then
  [ -n "$RETAKE" ] && { echo "Use --module or --retake, not both."; exit 1; }
  exec bash "$(dirname "$0")/module.sh" "$MODULE" "$ASSUME_YES"
fi
case "$RETAKE" in
  "") RETAKE=false ;;
  3.3|3.4|3.5) RETAKE=true ;;
  1.[1-5]|2.[1-6]|3.[12]) exec bash "$(dirname "$0")/retake.sh" "$RETAKE" "$ASSUME_YES" ;;
  *) echo "Which clip? Use a clip number from 1.1 to 3.5, like: --retake 1.4. To redo a whole module, use --module 1, 2 or 3."; exit 1 ;;
esac

problems=0
ok()   { printf '  OK    %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; problems=$((problems + 1)); }
fail() { printf '  FAIL  %s\n' "$1"; exit 1; }
step() { printf '\n%s\n' "$1"; }

top=$(git rev-parse --show-toplevel 2>/dev/null) && cd "$top" \
  || fail "Run this from inside your clone of globomantics-notes-demo (cd ~/_git/globomantics-notes-demo first)."

step "Tools"
command -v gh >/dev/null 2>&1 || fail "GitHub CLI (gh) not found. Install it (SETUP.md, What you need), then run: gh auth login --hostname github.com --git-protocol https --web"
gh api user >/dev/null 2>&1 || fail "GitHub CLI isn't signed in. Run: gh auth login --hostname github.com --git-protocol https --web"
ok "GitHub CLI signed in as $(gh api user --jq .login)"
node_version=$(node -v 2>/dev/null | sed 's/^v//') || true
if [ -z "$node_version" ]; then
  fail "Node.js not found. Install Node 24 LTS from https://nodejs.org. If you just installed it, open a new terminal window and run this again."
fi
major=${node_version%%.*}; rest=${node_version#*.}; minor=${rest%%.*}; patch=${rest#*.}; patch=${patch%%[!0-9]*}
# Angular CLI 22 supports ^22.22.3 || ^24.15.0 || >=26.0.0
if { [ "$major" -eq 22 ] && { [ "$minor" -gt 22 ] || { [ "$minor" -eq 22 ] && [ "${patch:-0}" -ge 3 ]; }; }; } \
  || { [ "$major" -eq 24 ] && [ "$minor" -ge 15 ]; } || [ "$major" -ge 26 ]; then
  ok "Node $node_version"
else
  fail "Node $node_version isn't supported. Install Node 24 LTS (24.15.0 or later). Node 22 (22.22.3 or later) and Node 26 or later also work; Node 23 and 25 don't."
fi
# On Windows (Git Bash), clip 2.6's repo hook runs in PowerShell 7 (pwsh), not bash.
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*)
    if command -v pwsh >/dev/null 2>&1; then
      ok "PowerShell $(pwsh -NoProfile -Command '$PSVersionTable.PSVersion.ToString()' 2>/dev/null | tr -d '\r') (clip 2.6's hook runs in it on Windows)"
    else
      fail "PowerShell 7 (pwsh) not found. On Windows, clip 2.6's hook runs in it. Run: winget install --id Microsoft.PowerShell, open a new Git Bash window, and run this again."
    fi ;;
esac

origin_url=$(git remote get-url origin 2>/dev/null) || fail "This clone has no 'origin' remote."
repo=$(printf '%s' "$origin_url" | sed -E 's#^(https://[^/]+/|git@[^:]+:|ssh://git@[^/]+/)##; s#\.git$##')
git fetch --quiet --prune origin || fail "Couldn't fetch from $repo. Check that you can reach github.com."
step "Repository: $repo"

gh api "repos/$repo" >/dev/null 2>&1 || fail "Couldn't find $repo on GitHub. Is 'origin' your copy?"
[ "$(gh api "repos/$repo" --jq .permissions.admin 2>/dev/null)" = "true" ] \
  || fail "$repo isn't your copy, or the GitHub CLI is signed in as another account ($(gh api user --jq .login)). Run this in the clone you made in SETUP.md step 2."

step "Git sign-in and name"
# Checks that git can push to your copy. A dry run pushes nothing.
can_push() { GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never git push --dry-run --quiet origin refs/remotes/origin/main:refs/heads/main >/dev/null 2>&1; }
if can_push; then
  ok "Git can sign in to github.com and push to your copy"
elif gh auth setup-git >/dev/null 2>&1 && can_push; then
  ok "Set git to sign in with the GitHub CLI, so it can push to your copy"
else
  fail "Git can't sign in to push to your copy. Check that gh auth status shows the account that owns $repo, run: gh auth setup-git, then run this again."
fi
# Clips 1.5 and 3.5 commit, and git needs a name and email for that. If yours aren't
# set, this sets them for this clone only, from your GitHub account.
if [ -n "$(git config user.name)" ] && [ -n "$(git config user.email)" ]; then
  ok "Git commits as $(git config user.name) <$(git config user.email)>"
else
  gh_user=$(gh api user --jq '[.login, (.id|tostring), (.name // .login)] | join("\t")')
  gh_login=$(printf '%s' "$gh_user" | cut -f1); gh_id=$(printf '%s' "$gh_user" | cut -f2); gh_name=$(printf '%s' "$gh_user" | cut -f3)
  [ -n "$(git config user.name)" ] || git config user.name "$gh_name"
  [ -n "$(git config user.email)" ] || git config user.email "$gh_id+$gh_login@users.noreply.github.com"
  ok "Set this clone's commit name and email from your GitHub account: $(git config user.name) <$(git config user.email)>"
fi

if $RETAKE; then
  step "Back to the start of clip 3.3 (--retake 3.3)"
  echo "  This undoes clips 3.3 to 3.5 and keeps everything before them:"
  echo "    - On GitHub ($repo): closes open pull requests, deletes every branch"
  echo "      except main and teammate/tag-filtering, and moves teammate/tag-filtering"
  echo "      back to its prepared commit. main is never changed."
  echo "    - In this clone: discards all uncommitted changes and untracked files,"
  echo "      and resets teammate/tag-filtering to match GitHub. Your my/tag-filtering"
  echo "      branch (clips 1.5 and 2.6) is kept, and you end up on it."
  if $ASSUME_YES; then
    answer=yes
    echo "  --yes given, so not asking."
  elif [ -t 0 ]; then
    read -r -p "  Type yes to continue: " answer
  else
    answer=
    echo "  This needs a terminal where you can type yes, or add --yes."
  fi
  [ "$answer" = "yes" ] || fail "Retake canceled. Nothing was changed."

  FROM_SETUP_SH=1 bash .github/course/setup-github.sh --start-over
  problems=$((problems + $?))
  git fetch --quiet --prune origin

  step "Your clone, back to the start of clip 3.3"
  git reset --quiet --hard && git clean -fdq \
    && ok "Discarded uncommitted changes and untracked files" \
    || warn "Couldn't discard local changes"
  if git rev-parse --verify --quiet refs/heads/my/tag-filtering >/dev/null; then
    git switch --quiet my/tag-filtering && ok "On my/tag-filtering, where clip 3.2 ended (kept as it was)" \
      || warn "Couldn't switch to my/tag-filtering"
  else
    git switch --quiet main && warn "There's no my/tag-filtering branch (clips 1.5 and 2.6 make it), so you're on main. Clip 3.3 still works from here." \
      || warn "Couldn't switch to main"
  fi
  if [ "$(git branch --show-current)" != "teammate/tag-filtering" ] \
    && git branch --quiet -f --track teammate/tag-filtering origin/teammate/tag-filtering; then
    ok "Local teammate/tag-filtering matches GitHub"
  else
    warn "Couldn't reset local teammate/tag-filtering"
  fi
  if [ -f .secrets/.env ] && [ -f .secrets/customers.csv ]; then ok "Fake secrets are still in .secrets/"; else warn ".secrets/ is missing. Run: bash .github/course/setup.sh"; fi

  printf '\n'
  if [ "$problems" -eq 0 ]; then
    echo "Done. Ready for clip 3.3."
  else
    echo "Done, with warning(s) above. Fix each one, then run this again."
  fi
  cat <<'EOF'

Your checklist (do these by hand; the script can't reach the Copilot app):
  [ ] Delete the session you started in clip 3.3, whatever Copilot
      named it (like Switch git branch, or Add tag filtering after 3.5). Right-click it, then Delete
  [ ] In the Sandbox settings, turn Outbound internet, Git credentials and GitHub CLI
      credentials off again (clip 3.3 turns them on). Leave .secrets denied
  [ ] Leave the tag filtering session (from clip 1.2; its name varies) alone
Packages weren't reinstalled, so the app can keep running (npm start).
To check before you start: bash .github/course/setup.sh --check 3.3
EOF
  [ "$problems" -eq 0 ]
  exit
fi

FROM_SETUP_SH=1 bash .github/course/setup-github.sh
problems=$((problems + $?))
git fetch --quiet --prune origin

step "Branches in your clone"
if git rev-parse --verify --quiet origin/main >/dev/null; then
  ok "Branch main exists"
else
  warn "Branch main is missing. Create your copy again from the template (SETUP.md step 2)."
fi
if git rev-parse --verify --quiet origin/teammate/tag-filtering >/dev/null \
  && git merge-base --is-ancestor origin/main origin/teammate/tag-filtering 2>/dev/null; then
  ok "teammate/tag-filtering is on top of main, ready for the last clips"
  # Make the local teammate/tag-filtering match GitHub, unless it already sits on top of
  # main (then it may hold your own Module 3 commits).
  if ! git merge-base --is-ancestor origin/main refs/heads/teammate/tag-filtering 2>/dev/null; then
    [ "$(git branch --show-current)" = "teammate/tag-filtering" ] && [ -z "$(git status --porcelain)" ] \
      && git switch --quiet main
    if [ "$(git branch --show-current)" = "teammate/tag-filtering" ]; then
      warn "Your local teammate/tag-filtering doesn't match GitHub. Commit or discard your changes, then run this again."
    else
      git branch --quiet -f --track teammate/tag-filtering origin/teammate/tag-filtering
    fi
  fi
else
  warn "teammate/tag-filtering isn't on top of your main. See the warnings above."
fi

step "Your clone"
if [ -n "$(git status --porcelain)" ]; then
  warn "You have uncommitted changes. Commit or discard them, then run this again."
else
  git switch --quiet main && git pull --quiet --ff-only && ok "On main and up to date" || warn "Couldn't switch to an up-to-date main"
fi
# Fake local secrets for the course. .gitignore keeps .secrets/ out of git, the way
# you'd keep a real .env out. Clip 1.1 asks Copilot to stay out of it, and clip 2.1
# denies it in the sandbox. --module 1 writes it again.
write_secrets() { bash .github/course/fake-secrets.sh; }
if [ -f .secrets/.env ] && [ -f .secrets/customers.csv ]; then
  ok "Fake secrets are in .secrets/ (not committed)"
elif write_secrets; then
  ok "Wrote fake secrets to .secrets/ (.gitignore keeps them out of git)"
else
  warn "Couldn't write .secrets/"
fi
git check-ignore -q .secrets/.env || warn ".secrets/ isn't ignored by git. Your .gitignore should list .secrets/."
if npm ci --no-audit --no-fund --loglevel=error >/dev/null; then ok "Installed packages (npm ci)"; else fail "npm ci failed. If the app is running (npm start), stop it with Ctrl+C, then run this again."; fi
if npm test >/tmp/globomantics-unit.log 2>&1; then
  esc=$(printf '\033')
  count=$(sed "s/${esc}\[[0-9;]*m//g" /tmp/globomantics-unit.log | grep -Eo 'Tests +[0-9]+ passed' | grep -Eo '[0-9]+' | tail -n 1)
  ok "Unit tests pass${count:+ ($count tests)}"
else
  warn "Unit tests failed. See /tmp/globomantics-unit.log"
fi
if $RUN_E2E; then
  npx playwright install chromium >/dev/null 2>&1
  if npm run e2e >/tmp/globomantics-e2e.log 2>&1; then ok "End-to-end tests pass"; else warn "End-to-end tests failed. See /tmp/globomantics-e2e.log"; fi
fi

printf '\n'
if [ "$problems" -eq 0 ]; then
  echo "Done. Everything the script can set up is ready."
else
  echo "Done, with $problems warning(s) or failure(s) above. Fix each one, then run this again."
fi
cat <<'EOF'

Your checklist (SETUP.md steps 4 to 6; do these by hand):
  [ ] Start the app (npm start) and open http://localhost:4200
  [ ] GitHub MCP server installed as HTTP (hosted), with your own fine-grained
      token (Copilot app: Customize > Browse > GitHub, Server type HTTP)
  [ ] Copilot app: wait to add your ~/_git/globomantics-notes-demo folder.
      Clip 1.1 adds it to the app as a repository, and you do it with the
      video. Already in the app's sidebar and you haven't watched clip 1.1?
      Remove it. Past clip 1.1? Leave it.
  [ ] Copilot app: Settings > Sessions > Tool permissions: Ask every time
  [ ] Copilot app: Settings > Computer Use: both switches off
  [ ] Copilot app: check the GitHub MCP server in a Chat, then delete the chat
EOF

# Exit 0 when there are no warnings or failures, so an AI agent can tell from the exit code.
[ "$problems" -eq 0 ]
