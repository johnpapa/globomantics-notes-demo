#!/usr/bin/env bash
# Sets up your copy of globomantics-notes-demo for the course, and checks it.
#
# Run it from the root of your clone:   bash .github/course/setup.sh
# Add --e2e to also run the Playwright end-to-end tests.
# Add --reset to put your clone and your repo on GitHub back to the clean course
# start first (see "Start over" in SETUP.md), then run the usual setup.
#
# It's safe to run more than once. It only adds what's missing, and it never
# changes a branch rule that already exists. It needs git, Node, npm, and the
# GitHub CLI (gh) signed in as the owner of the repo.
#
# The steps a person has to do (Docker Desktop, the GitHub MCP server, and the
# Copilot app's settings) are printed at the end.

set -uo pipefail

ISSUE_TITLE="Add tag-based filtering to the notes list"
RULESET_NAME="Protect main"
RUN_E2E=false
RESET=false
for arg in "$@"; do
  case "$arg" in
    --e2e) RUN_E2E=true ;;
    --reset) RESET=true ;;
    *) echo "Unknown option: $arg (use --e2e and/or --reset)"; exit 1 ;;
  esac
done

problems=0
ok()   { printf '  OK    %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; problems=$((problems + 1)); }
fail() { printf '  FAIL  %s\n' "$1"; exit 1; }
step() { printf '\n%s\n' "$1"; }

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || fail "Run this from inside your clone of globomantics-notes-demo."

step "Tools"
command -v gh >/dev/null || fail "GitHub CLI (gh) not found. Install it from https://cli.github.com, then run: gh auth login"
gh api user >/dev/null 2>&1 || fail "GitHub CLI isn't signed in. Run: gh auth login"
ok "GitHub CLI signed in as $(gh api user --jq .login)"
node_version=$(node -v 2>/dev/null | sed 's/^v//') || true
if [ -z "$node_version" ]; then
  fail "Node.js not found. Install Node 24 LTS from https://nodejs.org"
fi
major=${node_version%%.*}; rest=${node_version#*.}; minor=${rest%%.*}; patch=${rest#*.}; patch=${patch%%[!0-9]*}
# Angular CLI 22 supports ^22.22.3 || ^24.15.0 || >=26.0.0
if { [ "$major" -eq 22 ] && { [ "$minor" -gt 22 ] || { [ "$minor" -eq 22 ] && [ "${patch:-0}" -ge 3 ]; }; }; } \
  || { [ "$major" -eq 24 ] && [ "$minor" -ge 15 ]; } || [ "$major" -ge 26 ]; then
  ok "Node $node_version"
else
  fail "Node $node_version isn't supported. Install Node 24 LTS (24.15.0 or later), or 22.22.3 or later."
fi
if docker info >/dev/null 2>&1; then
  ok "Docker is running"
else
  warn "Docker isn't running (or isn't installed). Start Docker Desktop before the course; the GitHub MCP server needs it."
fi

origin_url=$(git remote get-url origin 2>/dev/null) || fail "This clone has no 'origin' remote."
repo=$(printf '%s' "$origin_url" | sed -E 's#^(https://[^/]+/|git@[^:]+:|ssh://git@[^/]+/)##; s#\.git$##')
gh api "repos/$repo" >/dev/null 2>&1 || fail "Couldn't find $repo on GitHub. Is 'origin' your copy?"
step "Repository: $repo"

# A copy made with "Use this template" gets branches with unrelated histories,
# and GitHub can't open a pull request between unrelated branches, so the last
# clip would fail. When feature/tag-filtering is missing or doesn't share history
# with main, rebuild it as one commit on top of main, with the same change as the
# course's own branch. A branch that already shares history with main is left alone.
course_branch() {
  git fetch --quiet --prune origin || { warn "git fetch failed"; return 1; }
  if git rev-parse --verify --quiet origin/feature/tag-filtering >/dev/null \
    && git merge-base origin/main origin/feature/tag-filtering >/dev/null 2>&1; then
    ok "Branch feature/tag-filtering exists and shares history with main"
    return 0
  fi
  template=$(gh api "repos/$repo" --jq '.template_repository.full_name // empty' 2>/dev/null)
  [ -n "$template" ] || template="johnpapa/globomantics-notes-demo"
  if ! git fetch --quiet "https://github.com/$template.git" \
    "+refs/heads/feature/tag-filtering:refs/course/template-feature" 2>/dev/null; then
    warn "Couldn't read feature/tag-filtering from $template, so it can't be rebuilt here."
    return 1
  fi
  src=$(git log --reverse --format='%H%x09%s' refs/course/template-feature \
    | awk -F '\t' -v t="$ISSUE_TITLE" '$2 == t { print $1; exit }')
  index=$(mktemp)
  rm -f "$index"
  if [ -n "$src" ] \
    && GIT_INDEX_FILE="$index" git read-tree origin/main \
    && git diff --binary "$src^" "$src" | GIT_INDEX_FILE="$index" git apply --cached \
    && tree=$(GIT_INDEX_FILE="$index" git write-tree) \
    && commit=$(git log -1 --format=%B "$src" | GIT_AUTHOR_NAME="Course setup" \
      GIT_AUTHOR_EMAIL="course-setup@users.noreply.github.com" GIT_COMMITTER_NAME="Course setup" \
      GIT_COMMITTER_EMAIL="course-setup@users.noreply.github.com" git commit-tree "$tree" -p origin/main) \
    && git push --quiet --force origin "$commit:refs/heads/feature/tag-filtering"; then
    ok "Rebuilt feature/tag-filtering on top of main, so the last clip can open a pull request"
  else
    warn "Couldn't rebuild feature/tag-filtering on top of main."
  fi
  rm -f "$index"
  git update-ref -d refs/course/template-feature 2>/dev/null
  git fetch --quiet --prune origin
  if [ "$(git branch --show-current)" != "feature/tag-filtering" ] \
    && git rev-parse --verify --quiet refs/heads/feature/tag-filtering >/dev/null; then
    git branch --quiet -f feature/tag-filtering origin/feature/tag-filtering
  fi
}

if $RESET; then
  step "Start over (--reset)"
  cat <<EOF
  This puts everything back to the clean course start:
    - On GitHub ($repo): closes open pull requests, deletes every branch
      except main and feature/tag-filtering, and moves feature/tag-filtering
      back to its original commit. main is never changed.
    - In this clone: discards all uncommitted changes and untracked files,
      deletes local branches except main and feature/tag-filtering, and
      resets both of those to the clean commits.
EOF
  read -r -p "  Type yes to continue: " answer
  [ "$answer" = "yes" ] || fail "Reset canceled. Nothing was changed."

  course_branch
  git rev-parse --verify --quiet origin/feature/tag-filtering >/dev/null \
    || fail "Branch feature/tag-filtering is missing on GitHub, and it couldn't be rebuilt."
  # The clean tip is the oldest commit on the branch whose subject is the course
  # issue title. Commits made during the course come after it.
  clean_tip=$(git log --reverse --format='%H%x09%s' origin/feature/tag-filtering \
    | awk -F '\t' -v t="$ISSUE_TITLE" '$2 == t { print $1; exit }')
  [ -n "$clean_tip" ] || fail "Couldn't find the original '$ISSUE_TITLE' commit on feature/tag-filtering."

  for n in $(gh api "repos/$repo/pulls?state=open&per_page=100" --jq '.[].number'); do
    if gh api -X PATCH "repos/$repo/pulls/$n" -f state=closed >/dev/null 2>&1; then
      ok "Closed pull request #$n"
    else
      warn "Couldn't close pull request #$n. Close it on github.com."
    fi
  done
  for b in $(gh api "repos/$repo/branches?per_page=100" --jq '.[].name'); do
    case "$b" in
      main|feature/tag-filtering) ;;
      *) if gh api -X DELETE "repos/$repo/git/refs/heads/$b" >/dev/null 2>&1; then
           ok "Deleted branch $b on GitHub"
         else
           warn "Couldn't delete branch $b on GitHub. Delete it on github.com."
         fi ;;
    esac
  done
  if [ "$(git rev-parse origin/feature/tag-filtering)" = "$clean_tip" ]; then
    ok "feature/tag-filtering on GitHub is already clean"
  elif git push --quiet --force origin "$clean_tip:refs/heads/feature/tag-filtering"; then
    ok "Moved feature/tag-filtering on GitHub back to its original commit"
  else
    warn "Couldn't reset feature/tag-filtering on GitHub."
  fi

  git reset --quiet --hard && git clean -fdq \
    && ok "Discarded uncommitted changes and untracked files" \
    || warn "Couldn't discard local changes"
  git checkout --quiet -B main origin/main && ok "Local main matches GitHub" || warn "Couldn't reset local main"
  for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
    case "$b" in
      main) ;;
      feature/tag-filtering) git branch --quiet -f "$b" "$clean_tip" && ok "Local feature/tag-filtering reset" ;;
      *) git branch --quiet -D "$b" && ok "Deleted local branch $b" ;;
    esac
  done
  git branch --quiet --set-upstream-to=origin/main main 2>/dev/null
  git fetch --quiet --prune origin
  echo "  Now running the usual setup checks."
fi

has_issues=$(gh api "repos/$repo" --jq .has_issues)
if [ "$has_issues" = "true" ]; then
  ok "Issues are on"
elif gh api -X PATCH "repos/$repo" -F has_issues=true >/dev/null 2>&1; then
  ok "Turned Issues on"
else
  warn "Issues are off and couldn't be turned on. Settings > General > Features > Issues."
fi

actions_enabled=$(gh api "repos/$repo/actions/permissions" --jq .enabled 2>/dev/null || echo unknown)
if [ "$actions_enabled" = "true" ]; then
  ok "Actions are on"
elif [ "$actions_enabled" = "unknown" ]; then
  warn "Couldn't check whether Actions are on. Check Settings > Actions > General > Allow all actions."
elif gh api -X PUT "repos/$repo/actions/permissions" -F enabled=true -f allowed_actions=all >/dev/null 2>&1; then
  ok "Turned Actions on"
else
  warn "Actions are off and couldn't be turned on. Settings > Actions > General > Allow all actions."
fi

branches=$(gh api "repos/$repo/branches?per_page=100" --jq '.[].name')
if printf '%s\n' "$branches" | grep -qx main; then
  ok "Branch main exists"
else
  warn "Branch main is missing. Create your copy again from the template."
fi
$RESET || course_branch

step "Course issue"
me=$(gh api user --jq .login)
number=$(gh api --paginate "repos/$repo/issues?state=all&per_page=100" \
  --jq ".[] | select(.pull_request == null) | select(.title == \"$ISSUE_TITLE\") | .number" | head -n 1)
if [ -z "$number" ]; then
  url=$(gh issue create --repo "$repo" --title "$ISSUE_TITLE" \
    --body-file .github/course/issue-1.md --assignee "@me") || fail "Couldn't create the course issue."
  number=${url##*/}
  ok "Created issue #$number and assigned it to you"
else
  ok "Issue #$number exists"
fi
state=$(gh api "repos/$repo/issues/$number" --jq .state)
[ "$state" = "open" ] || { gh issue reopen "$number" --repo "$repo" >/dev/null && ok "Reopened issue #$number"; }
if gh api "repos/$repo/issues/$number" --jq '.assignees[].login' | grep -qx "$me"; then
  ok "Issue #$number is assigned to you, so it shows under Issues > Assigned to me in the Copilot app"
elif gh issue edit "$number" --repo "$repo" --add-assignee "@me" >/dev/null; then
  ok "Assigned issue #$number to you, so it shows under Issues > Assigned to me in the Copilot app"
else
  warn "Couldn't assign issue #$number to you. Open it on github.com and pick yourself under Assignees."
fi
[ "$number" = "1" ] || warn "The course calls this issue #1. In your repo it's #$number, so use #$number instead."

step "Branch rule ($RULESET_NAME)"
ruleset_id=$(gh api "repos/$repo/rulesets" --jq ".[] | select(.name == \"$RULESET_NAME\") | .id" 2>/dev/null | head -n 1)
if [ -z "$ruleset_id" ]; then
  if gh api -X POST "repos/$repo/rulesets" --input .github/course/protect-main-ruleset.json >/dev/null 2>&1; then
    ok "Added the $RULESET_NAME rule: 1 approval and build-and-test required, nobody can bypass"
  else
    warn "Couldn't add the $RULESET_NAME rule. Free accounts can only add it to public repos. See SETUP.md, 'If the script can't add the branch rule'."
  fi
else
  ok "$RULESET_NAME rule exists (left as is)"
  bypass=$(gh api "repos/$repo/rulesets/$ruleset_id" --jq '.bypass_actors | length')
  if [ "$bypass" = "0" ]; then
    ok "Nobody can bypass it, so the last clip's merge stays blocked"
  else
    warn "Its bypass list isn't empty, so the last clip's merge won't show as blocked. Settings > Rules > Rulesets > $RULESET_NAME > remove everyone under Bypass list."
  fi
fi

step "Your clone"
git fetch --quiet origin || warn "git fetch failed"
if [ -n "$(git status --porcelain)" ]; then
  warn "You have uncommitted changes. Commit or discard them, then run this again."
else
  git switch --quiet main && git pull --quiet --ff-only && ok "On main and up to date" || warn "Couldn't switch to an up-to-date main"
fi
if npm ci --no-audit --no-fund --loglevel=error >/dev/null; then ok "Installed packages (npm ci)"; else fail "npm ci failed"; fi
if npm test >/tmp/globomantics-unit.log 2>&1; then
  count=$(sed 's/\x1b\[[0-9;]*m//g' /tmp/globomantics-unit.log | grep -Eo 'Tests +[0-9]+ passed' | grep -Eo '[0-9]+' | tail -n 1)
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
  echo "Done, with $problems warning(s) above. Fix those, then run this again."
fi
if $RESET; then
  cat <<'EOF'

The script can't reset these. Do them in the Copilot app and the browser:
  [ ] Delete old sessions: right-click each in the sidebar, then Delete
  [ ] Tool permissions back on Always ask, and the Sandbox settings below
  [ ] In the running app, click Reset sample notes, then Reset
EOF
fi
cat <<'EOF'

Still to do (SETUP.md steps 4 to 6):
  [ ] Start the app (npm start) and open http://localhost:4200
  [ ] Docker Desktop running, and the GitHub MCP server connected
      (Copilot app: Customize > MCP > Installed)
  [ ] Copilot app: your clone is listed under Sessions, and you trusted it
  [ ] Copilot app: Mode Interactive, Tool permissions Always ask
  [ ] Copilot app: Settings > Repositories > globomantics-notes-demo > Sandbox:
      Sandbox new sessions off, Denied empty, all four switches on
  [ ] Copilot app: Settings > Computer Use: both switches off
EOF
