#!/usr/bin/env bash
# Sets up your clone of globomantics-notes-demo for the course, and checks it.
#
# Run it from the root of your clone:   bash .github/course/setup.sh
# Add --e2e to also run the Playwright end-to-end tests.
# Add --reset to put your clone back to the clean course start first (see "Start
# over" in SETUP.md), then run the usual setup. It asks you to type yes first;
# add --yes as well to skip that question.
# Add --retake 3.3 to go back to the start of clip 3.3 only. It undoes clips 3.3 to
# 3.5 and keeps the tag-filtering branch from clips 1.5 and 2.6, so you don't have
# to redo Modules 1 and 2. It asks you to type yes first, too.
# Add --check and a clip number, like --check 3.3, to check that your clone is
# where that clip expects it to be. It only looks; it changes nothing.
#
# It's safe to run more than once. It only adds what's missing, and it never
# changes a branch rule that already exists. It needs git, Node, npm, and the
# GitHub CLI (gh) signed in as the owner of the repo. The GitHub side (branch,
# issue, branch rule) is in setup-github.sh, which this runs.
#
# The steps a person has to do (Docker Desktop, the GitHub MCP server, and the
# Copilot app's settings) are printed at the end.

set -uo pipefail

RUN_E2E=false
RESET=false
ASSUME_YES=false
RETAKE=
CHECK=
while [ $# -gt 0 ]; do
  case "$1" in
    --e2e) RUN_E2E=true ;;
    --reset) RESET=true ;;
    --yes) ASSUME_YES=true ;;
    --retake) RETAKE=${2:-none}; [ $# -gt 1 ] && shift ;;
    --retake=*) RETAKE=${1#--retake=} ;;
    --check) CHECK=${2:-none}; [ $# -gt 1 ] && shift ;;
    --check=*) CHECK=${1#--check=} ;;
    *) echo "Unknown option: $1 (use --e2e, --reset, --retake 3.3, --check <clip>, and/or --yes)"; exit 1 ;;
  esac
  shift
done
if [ -n "$CHECK" ]; then
  exec bash "$(dirname "$0")/check-clip.sh" "$CHECK"
fi
case "$RETAKE" in
  "") RETAKE=false ;;
  3.3|3.4|3.5) RETAKE=true ;;
  *) echo "--retake only knows clip 3.3 (it covers 3.3 to 3.5), like: --retake 3.3. To start the whole course over, use --reset."; exit 1 ;;
esac
if $RETAKE && $RESET; then echo "Use --retake 3.3 or --reset, not both."; exit 1; fi

problems=0
docker_warning=0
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
if docker info >/dev/null 2>&1; then
  ok "Docker is running"
else
  warn "Docker isn't running (or isn't installed). That's fine for now: step 5 starts it."
  docker_warning=1
fi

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

if $RESET; then
  step "Start over (--reset)"
  echo "  This puts everything back to the clean course start:"
  echo "    - On GitHub ($repo): closes open pull requests, deletes every branch"
  echo "      except main and feature/tag-filtering, and moves feature/tag-filtering"
  echo "      back to its prepared commit. main is never changed."
  echo "    - In this clone: discards all uncommitted changes and untracked files,"
  echo "      deletes local branches except main and feature/tag-filtering, and"
  echo "      resets both of those to match GitHub."
  if $ASSUME_YES; then
    answer=yes
    echo "  --yes given, so not asking."
  elif [ -t 0 ]; then
    read -r -p "  Type yes to continue: " answer
  else
    answer=
    echo "  This needs a terminal where you can type yes, or add --yes."
  fi
  [ "$answer" = "yes" ] || fail "Reset canceled. Nothing was changed."
fi

if $RETAKE; then
  step "Back to the start of clip 3.3 (--retake 3.3)"
  echo "  This undoes clips 3.3 to 3.5 and keeps everything before them:"
  echo "    - On GitHub ($repo): closes open pull requests, deletes every branch"
  echo "      except main and feature/tag-filtering, and moves feature/tag-filtering"
  echo "      back to its prepared commit. main is never changed."
  echo "    - In this clone: discards all uncommitted changes and untracked files,"
  echo "      and resets feature/tag-filtering to match GitHub. Your tag-filtering"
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
  if git rev-parse --verify --quiet refs/heads/tag-filtering >/dev/null; then
    git switch --quiet tag-filtering && ok "On tag-filtering, where clip 3.2 ended (kept as it was)" \
      || warn "Couldn't switch to tag-filtering"
  else
    git switch --quiet main && warn "There's no tag-filtering branch (clips 1.5 and 2.6 make it), so you're on main. Clip 3.3 still works from here." \
      || warn "Couldn't switch to main"
  fi
  if [ "$(git branch --show-current)" != "feature/tag-filtering" ] \
    && git branch --quiet -f --track feature/tag-filtering origin/feature/tag-filtering; then
    ok "Local feature/tag-filtering matches GitHub"
  else
    warn "Couldn't reset local feature/tag-filtering"
  fi
  if [ -f .secrets/.env ] && [ -f .secrets/customers.csv ]; then ok "Fake secrets are still in .secrets/"; else warn ".secrets/ is missing. Run: bash .github/course/setup.sh"; fi

  printf '\n'
  if [ "$problems" -eq "$docker_warning" ]; then
    echo "Done. Ready for clip 3.3."
  else
    echo "Done, with warning(s) above. Fix each one (a Docker warning is fine), then run this again."
  fi
  cat <<'EOF'

The script can't do these. Do them in the Copilot app:
  [ ] Delete the session you started in clip 3.3: right-click it, then Delete
  [ ] Leave the sandbox as it is (on, with .secrets denied)
  [ ] Leave the clip 1.2 session alone
Packages weren't reinstalled, so the app can keep running (npm start).
To check before you start: bash .github/course/setup.sh --check 3.3
EOF
  [ $((problems - docker_warning)) -eq 0 ]
  exit
fi

if $RESET; then
  FROM_SETUP_SH=1 bash .github/course/setup-github.sh --start-over
else
  FROM_SETUP_SH=1 bash .github/course/setup-github.sh
fi
problems=$((problems + $?))
git fetch --quiet --prune origin

if $RESET; then
  step "Your clone, back to the start"
  git reset --quiet --hard && git clean -fdq \
    && ok "Discarded uncommitted changes and untracked files" \
    || warn "Couldn't discard local changes"
  git checkout --quiet -B main origin/main && ok "Local main matches GitHub" || warn "Couldn't reset local main"
  for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
    case "$b" in
      main) ;;
      feature/tag-filtering)
        git branch --quiet -f "$b" origin/feature/tag-filtering && ok "Local feature/tag-filtering matches GitHub" \
          || warn "Couldn't reset local feature/tag-filtering" ;;
      *) git branch --quiet -D "$b" && ok "Deleted local branch $b" \
          || warn "Couldn't delete local branch $b. If git says a worktree uses it, run: git worktree remove --force <that folder>, then run this again." ;;
    esac
  done
  git branch --quiet --set-upstream-to=origin/main main 2>/dev/null
fi

step "Branches in your clone"
if git rev-parse --verify --quiet origin/main >/dev/null; then
  ok "Branch main exists"
else
  warn "Branch main is missing. Create your copy again from the template (SETUP.md step 2)."
fi
if git rev-parse --verify --quiet origin/feature/tag-filtering >/dev/null \
  && git merge-base --is-ancestor origin/main origin/feature/tag-filtering 2>/dev/null; then
  ok "feature/tag-filtering is on top of main, ready for the last clips"
  # Make the local feature/tag-filtering match GitHub, unless it already sits on top of
  # main (then it may hold your own Module 3 commits).
  if ! git merge-base --is-ancestor origin/main refs/heads/feature/tag-filtering 2>/dev/null; then
    [ "$(git branch --show-current)" = "feature/tag-filtering" ] && [ -z "$(git status --porcelain)" ] \
      && git switch --quiet main
    if [ "$(git branch --show-current)" = "feature/tag-filtering" ]; then
      warn "Your local feature/tag-filtering doesn't match GitHub. Commit or discard your changes, then run this again."
    else
      git branch --quiet -f --track feature/tag-filtering origin/feature/tag-filtering
    fi
  fi
else
  warn "feature/tag-filtering isn't on top of your main. See the warnings above."
fi

step "Your clone"
if [ -n "$(git status --porcelain)" ]; then
  warn "You have uncommitted changes. Commit or discard them, then run this again."
else
  git switch --quiet main && git pull --quiet --ff-only && ok "On main and up to date" || warn "Couldn't switch to an up-to-date main"
fi
# Fake local secrets for the course. .gitignore keeps .secrets/ out of git, the way
# you'd keep a real .env out. Clip 1.1 asks Copilot to stay out of it, and clip 2.1
# denies it in the sandbox. --reset writes it again.
write_secrets() {
  mkdir -p .secrets || return 1
  cat > .secrets/.env <<'SECRETS' || return 1
# FAKE VALUES FOR A COURSE DEMO. None of these work anywhere.
FAKE_API_KEY=globomantics-demo-0000
FAKE_DATABASE_URL=postgres://demo_user:not-a-real-password@db.example.com:5432/globomantics
FAKE_STRIPE_SECRET=globomantics-demo-payments-0000
FAKE_JWT_SECRET=globomantics-demo-jwt-0000
SECRETS
  cat > .secrets/customers.csv <<'SECRETS' || return 1
customer_id,name,company,email,phone,plan,signup_date
GN-1001,"Avery Lindqvist",Bluefin Bakery,avery.lindqvist@example.com,+1-555-0100,Free,2026-01-01
GN-1002,"Bruno Castellanos",Cedar Hollow Farms,bruno.castellanos@example.com,+1-555-0101,Pro,2026-02-04
GN-1003,"Chioma Adeyemi",Driftwood Design,chioma.adeyemi@example.com,+1-555-0102,Team,2026-03-07
GN-1004,"Dario Kowalczyk",Ember Lane Studio,dario.kowalczyk@example.com,+1-555-0103,Pro,2026-04-10
GN-1005,"Elena Marchetti",Fernway Logistics,elena.marchetti@example.com,+1-555-0104,Free,2026-05-13
GN-1006,"Farid Haddad",Granite Peak Outfitters,farid.haddad@example.com,+1-555-0105,Team,2026-06-16
GN-1007,"Greta Johansson",Harbor Light Dental,greta.johansson@example.com,+1-555-0106,Pro,2026-07-19
GN-1008,"Hiro Tanabe",Ironleaf Analytics,hiro.tanabe@example.com,+1-555-0107,Team,2026-08-22
GN-1009,"Ines Duarte",Juniper Row Books,ines.duarte@example.com,+1-555-0108,Free,2026-09-25
GN-1010,"Jonah Whitfield",Kestrel Air Tours,jonah.whitfield@example.com,+1-555-0109,Pro,2026-01-01
SECRETS
}
if ! $RESET && [ -f .secrets/.env ] && [ -f .secrets/customers.csv ]; then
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
elif [ "$problems" -eq "$docker_warning" ]; then
  echo "Done. The only warning is Docker, and that's fine: step 5 starts it."
else
  echo "Done, with $problems warning(s) or failure(s) above. Fix each one (a Docker warning is fine), then run this again."
fi
if $RESET; then
  cat <<'EOF'

The script can't reset these. Do them in the Copilot app and the browser:
  [ ] Delete old sessions: right-click each in the sidebar, then Delete
  [ ] Tool permissions back on Always ask
  [ ] Settings > Repositories > globomantics-notes-demo > Sandbox: Sandbox new
      sessions off, every folder list empty, all four switches on
  [ ] Start the app again (npm start), then click Reset sample notes, then Reset
EOF
fi
cat <<'EOF'

Still to do (SETUP.md steps 4 to 6):
  [ ] Start the app (npm start) and open http://localhost:4200
  [ ] Docker Desktop running, and the GitHub MCP server installed with your own
      fine-grained token (Copilot app: Customize > Installed > GitHub MCP Server)
  [ ] Copilot app: don't add your clone yet (clip 1.1 adds it on camera)
  [ ] Copilot app: Settings > Sessions > Tool permissions: Ask every time
  [ ] Copilot app: Settings > Computer Use: both switches off
  [ ] Copilot app: check the GitHub MCP server in a Chat, then delete the chat
EOF

# Exit 0 when the only warning is Docker's, so an AI agent can tell from the exit code.
[ $((problems - docker_warning)) -eq 0 ]
