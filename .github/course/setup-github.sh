#!/usr/bin/env bash
# The GitHub side of the course setup. Learners don't run this themselves: setup.sh
# runs it, and so can the optional "Set up course" workflow (Actions tab).
#
# It's safe to run more than once. It:
#   - makes sure teammate/tag-filtering is one commit on top of your main, with the
#     course's change. A copy made from a template doesn't share history with main,
#     and GitHub can't open a pull request between unrelated branches.
#   - creates the course issue (once), reopens it if it was closed, and assigns it to
#     you, so it shows under Issues > Assigned to me in the Copilot app
#   - turns on Issues and Actions, and adds the Protect main branch rule if it's missing
# With --start-over it first closes open pull requests, deletes every branch except
# main and teammate/tag-filtering, and moves teammate/tag-filtering back to its
# prepared commit. main is never changed.
#
# Needs git and the GitHub CLI (gh) with a token that can write to the repo.

set -uo pipefail

ISSUE_TITLE="Add tag-based filtering to the notes list"
RULESET_NAME="Protect main"
START_OVER=false
for arg in "$@"; do
  case "$arg" in
    --start-over) START_OVER=true ;;
    *) echo "Unknown option: $arg"; exit 1 ;;
  esac
done

problems=0
ok()   { printf '  OK    %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; problems=$((problems + 1)); }
fail() { printf '  FAIL  %s\n' "$1"; exit 1; }
summary() { [ -n "${GITHUB_STEP_SUMMARY:-}" ] && printf '%s\n' "$1" >> "$GITHUB_STEP_SUMMARY"; return 0; }

top=$(git rev-parse --show-toplevel 2>/dev/null) && cd "$top" || fail "Run this from inside a clone of the repo."
if [ -n "${GITHUB_REPOSITORY:-}" ]; then
  repo=$GITHUB_REPOSITORY
else
  origin_url=$(git remote get-url origin 2>/dev/null) || fail "This clone has no 'origin' remote."
  repo=$(printf '%s' "$origin_url" | sed -E 's#^(https://[^/]+/|git@[^:]+:|ssh://git@[^/]+/)##; s#\.git$##')
fi
gh api "repos/$repo" >/dev/null 2>&1 || fail "Couldn't find $repo on GitHub."
[ -n "${FROM_SETUP_SH:-}" ] || printf '\nGitHub: %s\n' "$repo"

# The prepared commit is the first one on the branch whose subject is the issue title.
prepared_commit() {
  git log --reverse --format='%H%x09%s' "$1" | awk -F '\t' -v t="$ISSUE_TITLE" '$2 == t { print $1; exit }'
}

# Make teammate/tag-filtering one commit on top of origin/main, with the same change as
# the course's own branch, unless it already sits on top of the current main.
course_branch() {
  git fetch --quiet --prune origin || { warn "git fetch failed"; return 1; }
  if git rev-parse --verify --quiet origin/teammate/tag-filtering >/dev/null \
    && git merge-base --is-ancestor origin/main origin/teammate/tag-filtering 2>/dev/null; then
    ok "teammate/tag-filtering is on top of main"
    return 0
  fi
  template=$(gh api "repos/$repo" --jq '.template_repository.full_name // empty' 2>/dev/null)
  [ -n "$template" ] || template="johnpapa/globomantics-notes-demo"
  if ! git fetch --quiet "https://github.com/$template.git" \
    "+refs/heads/teammate/tag-filtering:refs/course/template-feature" 2>/dev/null; then
    warn "Couldn't read teammate/tag-filtering from $template, so it can't be rebuilt."
    return 1
  fi
  src=$(prepared_commit refs/course/template-feature)
  index=$(mktemp)
  rm -f "$index"
  if [ -n "$src" ] \
    && GIT_INDEX_FILE="$index" git read-tree origin/main \
    && git diff-tree -p --binary --no-color "$src^" "$src" | GIT_INDEX_FILE="$index" git apply --cached \
    && tree=$(GIT_INDEX_FILE="$index" git write-tree) \
    && commit=$(git log -1 --format=%B "$src" | GIT_AUTHOR_NAME="Course setup" \
      GIT_AUTHOR_EMAIL="course-setup@users.noreply.github.com" GIT_COMMITTER_NAME="Course setup" \
      GIT_COMMITTER_EMAIL="course-setup@users.noreply.github.com" git commit-tree "$tree" -p origin/main) \
    && git push --quiet --force origin "$commit:refs/heads/teammate/tag-filtering"; then
    ok "Put teammate/tag-filtering on top of main, so the last clip can open a pull request"
  else
    warn "Couldn't put teammate/tag-filtering on top of main."
  fi
  rm -f "$index"
  git update-ref -d refs/course/template-feature 2>/dev/null
  git fetch --quiet --prune origin
}

if $START_OVER; then
  printf '\nStart over\n'
  for n in $(gh api "repos/$repo/pulls?state=open&per_page=100" --jq '.[].number'); do
    if gh api -X PATCH "repos/$repo/pulls/$n" -f state=closed >/dev/null 2>&1; then
      ok "Closed pull request #$n"
    else
      warn "Couldn't close pull request #$n. Close it on github.com."
    fi
  done
  for b in $(gh api "repos/$repo/branches?per_page=100" --jq '.[].name'); do
    case "$b" in
      main|teammate/tag-filtering) ;;
      *) if gh api -X DELETE "repos/$repo/git/refs/heads/$b" >/dev/null 2>&1; then
           ok "Deleted branch $b"
         else
           warn "Couldn't delete branch $b. Delete it on github.com."
         fi ;;
    esac
  done
  git fetch --quiet --prune origin
  if git rev-parse --verify --quiet origin/teammate/tag-filtering >/dev/null; then
    clean_tip=$(prepared_commit origin/teammate/tag-filtering)
    if [ -z "$clean_tip" ]; then
      warn "Couldn't find the '$ISSUE_TITLE' commit on teammate/tag-filtering."
    elif [ "$(git rev-parse origin/teammate/tag-filtering)" = "$clean_tip" ]; then
      ok "teammate/tag-filtering is already at its prepared commit"
    elif git push --quiet --force origin "$clean_tip:refs/heads/teammate/tag-filtering"; then
      ok "Moved teammate/tag-filtering back to its prepared commit"
    else
      warn "Couldn't move teammate/tag-filtering back to its prepared commit."
    fi
  fi
fi

printf '\nPrepared branch\n'
course_branch
# On your computer, move your local copy of the branch to match GitHub, unless you're on it.
# A local copy already on top of main may hold your own commits, so it's left alone.
if [ -z "${GITHUB_ACTIONS:-}" ] && [ "$(git branch --show-current)" != "teammate/tag-filtering" ] \
  && git rev-parse --verify --quiet refs/heads/teammate/tag-filtering >/dev/null \
  && ! git merge-base --is-ancestor origin/main refs/heads/teammate/tag-filtering 2>/dev/null; then
  git branch --quiet -f --track teammate/tag-filtering origin/teammate/tag-filtering \
    && ok "Moved your local teammate/tag-filtering to match"
fi

printf '\nIssues, Actions and the course issue\n'
if [ "$(gh api "repos/$repo" --jq .has_issues)" = "true" ]; then
  ok "Issues are on"
elif gh api -X PATCH "repos/$repo" -F has_issues=true >/dev/null 2>&1; then
  ok "Turned Issues on"
else
  fail "Issues are off and couldn't be turned on. Settings > General > Features > Issues, then run this again."
fi
actions_enabled=$(gh api "repos/$repo/actions/permissions" --jq .enabled 2>/dev/null || echo unknown)
if [ "$actions_enabled" = "true" ]; then
  ok "Actions are on, so pull requests get their checks"
elif [ "$actions_enabled" = "false" ] \
  && gh api -X PUT "repos/$repo/actions/permissions" -F enabled=true -f allowed_actions=all >/dev/null 2>&1; then
  ok "Turned Actions on, so pull requests get their checks"
elif [ "$actions_enabled" = "false" ]; then
  warn "Actions are off and couldn't be turned on. Settings > Actions > General > Allow all actions."
fi
assignee=${GITHUB_ACTOR:-$(gh api user --jq .login)}
number=$(gh api --paginate "repos/$repo/issues?state=all&per_page=100&sort=created&direction=asc" \
  --jq ".[] | select(.pull_request == null) | select(.title == \"$ISSUE_TITLE\") | .number" | head -n 1)
if [ -z "$number" ]; then
  url=$(gh issue create --repo "$repo" --title "$ISSUE_TITLE" \
    --body-file .github/course/issue-1.md --assignee "$assignee") || fail "Couldn't create the course issue."
  number=${url##*/}
  ok "Created issue #$number and assigned it to $assignee"
else
  ok "Issue #$number exists"
  if [ "$(gh api "repos/$repo/issues/$number" --jq .state)" != "open" ]; then
    gh issue reopen "$number" --repo "$repo" >/dev/null && ok "Reopened issue #$number"
  fi
  if gh api "repos/$repo/issues/$number" --jq '.assignees[].login' | grep -qx "$assignee"; then
    ok "Issue #$number is assigned to $assignee"
  elif gh issue edit "$number" --repo "$repo" --add-assignee "$assignee" >/dev/null; then
    ok "Assigned issue #$number to $assignee"
  else
    warn "Couldn't assign issue #$number. Open it on github.com and pick yourself under Assignees."
  fi
fi
summary "## Your course issue is #$number"
if [ "$number" != "1" ]; then
  echo "  The course calls this issue #1. In your repo it's #$number, so use #$number instead."
  summary "The course calls it issue #1. Use **#$number** wherever the course says #1."
fi

printf '\nBranch rule (%s)\n' "$RULESET_NAME"
rulesets=$(gh api "repos/$repo/rulesets" --jq ".[] | select(.name == \"$RULESET_NAME\") | .id" 2>/dev/null)
ruleset_id=$(printf '%s\n' "$rulesets" | head -n 1)
if [ -z "$ruleset_id" ]; then
  if gh api -X POST "repos/$repo/rulesets" --input .github/course/protect-main-ruleset.json >/dev/null 2>&1; then
    ok "Added the $RULESET_NAME rule: 1 approval and build-and-test required, nobody can bypass"
  else
    if [ -n "${GITHUB_ACTIONS:-}" ]; then
      echo "  Not there yet. Run setup.sh on your computer (SETUP.md step 3) to add it."
      summary "The **$RULESET_NAME** branch rule isn't there yet: run setup.sh (SETUP.md step 3)."
    else
      warn "Couldn't add the $RULESET_NAME rule. Free accounts can only add it to public repos. See SETUP.md, 'If the script can't add the branch rule'."
    fi
  fi
else
  ok "$RULESET_NAME rule exists"
  bypass=$(gh api "repos/$repo/rulesets/$ruleset_id" --jq '.bypass_actors | length' 2>/dev/null)
  if [ -n "$bypass" ] && [ "$bypass" != "0" ]; then
    warn "Its bypass list isn't empty, so the last clip's merge won't show as blocked. Settings > Rules > Rulesets > $RULESET_NAME > remove everyone under Bypass list."
  fi
fi

if [ "$problems" -gt 0 ]; then
  [ -n "${FROM_SETUP_SH:-}" ] || printf '\nDone, with %s warning(s) above.\n' "$problems"
  exit "$problems"
fi
[ -n "${FROM_SETUP_SH:-}" ] || printf '\nDone.\n'
