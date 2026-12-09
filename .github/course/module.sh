#!/usr/bin/env bash
# Puts your clone where a module starts, so you can do (or redo) that module.
#
#   bash .github/course/setup.sh --module 1   # start the course over
#   bash .github/course/setup.sh --module 2   # keep Module 1's work, undo anything after it
#   bash .github/course/setup.sh --module 3   # keep Modules 1 and 2, undo anything after them
#
# It only changes what that module needs, says what it changed and why, and ends with
# the few things in the Copilot app it can't see. If it's about to throw away work
# (uncommitted changes, commits, branches), it lists that work and asks you to type
# yes first. Add --yes to skip the question.

set -uo pipefail

# Everything runs inside main(), so bash reads the whole file before it starts. The
# script switches branches, and that can change or remove this file on disk mid-run.
# (Empty arrays use ${a[@]+"${a[@]}"}, because macOS bash 3.2 with set -u treats
# "${a[@]}" on an empty array as unbound.)
main() {

module=${1:-}
ASSUME_YES=${2:-false}
case "$module" in
  1|2|3) ;;
  *) echo "Which module? Use 1, 2 or 3, like: bash .github/course/setup.sh --module 2"; exit 1 ;;
esac

WORK=my/tag-filtering               # the branch clip 1.5 makes
PREPARED=teammate/tag-filtering   # the branch that came with the repo (clips 3.3 to 3.5)
HOOK=.github/hooks/protect-sensitive.json
ISSUE_TITLE="Add tag-based filtering to the notes list"

problems=0
done_lines=()
todo=()
did()     { done_lines+=("$1"); }
problem_lines=()
problem() { problem_lines+=("$1"); problems=$((problems + 1)); }
stop()    { printf '\n  !  %s\n' "$1"; exit 1; }

top=$(git rev-parse --show-toplevel 2>/dev/null) && cd "$top" \
  || stop "Run this from inside your clone (cd ~/_git/globomantics-notes-demo first)."
gh api user >/dev/null 2>&1 \
  || stop "The GitHub CLI isn't signed in. Run: gh auth login --hostname github.com --git-protocol https --web"
repo=$(git remote get-url origin 2>/dev/null | sed -E 's#^(https://[^/]+/|git@[^:]+:|ssh://git@[^/]+/)##; s#\.git$##')
[ "$(gh api "repos/$repo" --jq .permissions.admin 2>/dev/null)" = "true" ] \
  || stop "$repo isn't your copy, or gh is signed in as someone else. Run this in the clone from SETUP.md step 2."
git fetch --quiet --prune origin || stop "Couldn't reach GitHub. Check your connection and run this again."
# The fake-secrets writer isn't on older branches, so keep a copy before switching.
secrets_writer=$(mktemp)
cp .github/course/fake-secrets.sh "$secrets_writer" 2>/dev/null || stop "Missing .github/course/fake-secrets.sh. Run: git pull, then this again."

printf '\nGetting %s ready for Module %s\n' "$repo" "$module"

has_branch() { git rev-parse --verify --quiet "refs/heads/$1" >/dev/null; }
# The commit on my/tag-filtering that added the repo hook (clip 2.6), if there is one.
hook_commit() { git log --reverse --format=%H --diff-filter=A "origin/main..$WORK" -- "$HOOK" 2>/dev/null | head -n 1; }

# ---- 1. Work out what would be thrown away, and ask once --------------------------
lose=()
dirty=$(git status --porcelain)
[ -n "$dirty" ] && lose+=("$(printf '%s\n' "$dirty" | grep -c .) uncommitted or new file(s) in your clone")
open_prs=$(gh api "repos/$repo/pulls?state=open&per_page=100" --jq '.[] | "#\(.number) \(.title)"')
[ -n "$open_prs" ] && while IFS= read -r pr; do lose+=("Pull request $pr gets closed"); done <<< "$open_prs"
extra_remote=$(gh api "repos/$repo/branches?per_page=100" --jq '.[].name' | grep -vx -e main -e "$PREPARED")
[ -n "$extra_remote" ] && while IFS= read -r b; do lose+=("Branch $b on GitHub gets deleted"); done <<< "$extra_remote"
if [ "$module" = 1 ]; then
  for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
    case "$b" in main|"$PREPARED") ;; *) lose+=("Local branch $b gets deleted (with its commits)") ;; esac
  done
elif has_branch "$WORK"; then
  h=$(hook_commit)
  work_first=$(git rev-list --reverse "origin/main..$WORK" | head -n 1)
  for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
    case "$b" in main|"$PREPARED"|"$WORK") ;; *) lose+=("Local branch $b gets deleted (the course doesn't use it)") ;; esac
  done
  if [ "$module" = 2 ] && [ -n "$work_first" ] && [ "$(git rev-list --count "$work_first..$WORK")" -gt 0 ]; then
    while IFS= read -r c; do lose+=("Commit on $WORK after clip 1.5's gets removed: $c"); done < <(git log --format='%h %s' "$work_first..$WORK")
  elif [ "$module" = 3 ] && [ -n "$h" ]; then
    n=$(git rev-list --count "$h..$WORK")
    [ "$n" -gt 0 ] && lose+=("$n commit(s) on $WORK made after clip 2.6 get removed")
  fi
fi

if [ ${#lose[@]} -gt 0 ]; then
  printf '\n  This throws away work from an earlier run:\n'
  for l in ${lose[@]+"${lose[@]}"}; do printf '    - %s\n' "$l"; done
  if [ "$ASSUME_YES" = true ]; then
    echo "  (--yes given, so not asking)"
  elif [ -t 0 ]; then
    read -r -p "  Type yes to go ahead: " answer
    [ "$answer" = yes ] || { echo "  Canceled. Nothing was changed."; exit 1; }
  else
    stop "This needs you to type yes. Run it in a terminal, or add --yes."
  fi
fi

# ---- 2. GitHub: no leftover pull requests or branches, prepared branch reset -------
[ -n "$open_prs" ] && while IFS= read -r pr; do
  n=${pr%% *}; n=${n#\#}
  gh api -X PATCH "repos/$repo/pulls/$n" -f state=closed >/dev/null 2>&1 \
    && did "Closed pull request #$n (left from an earlier run of clip 3.5)" \
    || problem "Couldn't close pull request #$n. Close it on github.com."
done <<< "$open_prs"
[ -n "$extra_remote" ] && while IFS= read -r b; do
  gh api -X DELETE "repos/$repo/git/refs/heads/$b" >/dev/null 2>&1 \
    && did "Deleted branch $b on GitHub (left from an earlier run)" \
    || problem "Couldn't delete branch $b on GitHub. Delete it on github.com."
done <<< "$extra_remote"
git fetch --quiet --prune origin

prepared=$(git log --reverse --format='%H%x09%s' "origin/$PREPARED" 2>/dev/null | awk -F '\t' -v t="$ISSUE_TITLE" '$2 == t { print $1; exit }')
if [ -z "$prepared" ] || ! git merge-base --is-ancestor origin/main "$prepared" 2>/dev/null; then
  # Missing, or not on top of main: let the full GitHub setup rebuild it. Its exit code
  # also counts unrelated warnings (like a non-empty bypass list), so check the branch itself.
  FROM_SETUP_SH=1 bash .github/course/setup-github.sh >/dev/null 2>&1
  git fetch --quiet --prune origin
  prepared=$(git log --reverse --format='%H%x09%s' "origin/$PREPARED" 2>/dev/null | awk -F '\t' -v t="$ISSUE_TITLE" '$2 == t { print $1; exit }')
  if [ -n "$prepared" ] && git merge-base --is-ancestor origin/main "$prepared" 2>/dev/null; then
    did "Rebuilt $PREPARED on GitHub on top of main (clips 3.3 to 3.5 use it)"
  else
    problem "Couldn't fix $PREPARED on GitHub. Run: bash .github/course/setup.sh"
  fi
elif [ "$(git rev-parse "origin/$PREPARED")" != "$prepared" ]; then
  git push --quiet --force origin "$prepared:refs/heads/$PREPARED" \
    && did "Moved $PREPARED on GitHub back to its prepared commit (clip 3.5 had pushed to it)" \
    || problem "Couldn't move $PREPARED on GitHub back to its prepared commit."
  git fetch --quiet --prune origin
fi

# The course issue: open, and assigned to you (the app's Issues view shows "Assigned to me").
me=$(gh api user --jq .login)
issue=$(gh api "repos/$repo/issues?state=all&per_page=100&sort=created&direction=asc" \
  --jq ".[] | select(.pull_request == null) | select(.title == \"$ISSUE_TITLE\") | .number" | head -n 1)
if [ -z "$issue" ]; then
  problem "The course issue is missing. Run: bash .github/course/setup.sh"
else
  if [ "$(gh api "repos/$repo/issues/$issue" --jq .state)" != open ]; then
    gh api -X PATCH "repos/$repo/issues/$issue" -f state=open >/dev/null 2>&1 && did "Reopened the course issue #$issue"
  fi
  gh api "repos/$repo/issues/$issue" --jq '.assignees[].login' | grep -qx "$me" \
    || { gh api -X POST "repos/$repo/issues/$issue/assignees" -f "assignees[]=$me" >/dev/null 2>&1 && did "Assigned the course issue #$issue to you"; }
  others=$(gh api "repos/$repo/issues?state=open&per_page=100" --jq ".[] | select(.pull_request == null) | select(.number != $issue) | \"#\(.number) \(.title)\"")
  [ -n "$others" ] && while IFS= read -r i; do
    todo+=("github.com: delete issue $i (left from an earlier run; only #$issue should be open). Open it, then Delete issue at the bottom of the right sidebar.")
  done <<< "$others"
fi

# ---- 3. Your clone ------------------------------------------------------------------
if [ -n "$dirty" ]; then
  git reset --quiet --hard && git clean -fdq \
    && did "Threw away uncommitted changes and new files" \
    || problem "Couldn't throw away the uncommitted changes."
fi

switch_to() {
  [ "$(git branch --show-current)" = "$1" ] && return 0
  git switch --quiet "$1" && did "Switched to $1 ($2)" || problem "Couldn't switch to $1. If git says another worktree uses it, close that session in the app, then run this again."
}

case "$module" in
  1)
    if [ "$(git branch --show-current)" != main ] || [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
      git checkout --quiet -B main origin/main && git branch --quiet --set-upstream-to=origin/main main \
        && did "Switched to main, matching GitHub (Module 1 starts there)" \
        || problem "Couldn't switch to main."
    fi
    for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
      case "$b" in
        main|"$PREPARED") ;;
        *) git branch --quiet -D "$b" \
             && did "Deleted local branch $b (clip 1.5 makes $WORK again)" \
             || problem "Couldn't delete local branch $b. If a worktree uses it, run: git worktree list, then git worktree remove --force <that folder>." ;;
      esac
    done
    if bash "$secrets_writer"; then did "Wrote the fake secrets in .secrets/ again (clip 1.1 reads them)"; else problem "Couldn't write .secrets/"; fi
    ;;
  2|3)
    if ! has_branch "$WORK"; then
      problem "There's no $WORK branch. Module $module builds on Module 1: clips 1.2 to 1.5 make it. Do those first."
    else
      switch_to "$WORK" "the branch clip 1.5 made, where Module $module starts"
      if [ "$(git rev-list --count "origin/main..$WORK")" = 0 ]; then
        problem "$WORK has no commits. Clip 1.5 commits the tag filtering work. Redo it, then run this again."
      fi
      for b in $(git for-each-ref --format='%(refname:short)' refs/heads); do
        case "$b" in
          main|"$PREPARED"|"$WORK") ;;
          *) git branch --quiet -D "$b" && did "Deleted local branch $b (the course doesn't use it)" \
               || problem "Couldn't delete local branch $b. If a worktree uses it, close that session in the app, then run this again." ;;
        esac
      done
      # Keep the scripts and docs on $WORK current: replay its commits on the latest main.
      if ! git merge-base --is-ancestor origin/main "$WORK"; then
        if git rebase --quiet origin/main >/dev/null 2>&1; then
          did "Moved your $WORK commits on top of the latest main, so the course scripts on it are current"
        else
          git rebase --abort >/dev/null 2>&1
          problem "Couldn't move $WORK on top of the latest main. Tell whoever helps you with the course."
        fi
      fi
      work_first=$(git rev-list --reverse "origin/main..$WORK" | head -n 1)
      h=$(hook_commit)
      if [ "$module" = 2 ] && [ -n "$work_first" ] && [ "$(git rev-list --count "$work_first..$WORK")" -gt 0 ]; then
        git reset --quiet --hard "$work_first" && did "Kept only clip 1.5's commit on $WORK (removed later ones; 2.6 adds the hook on camera)"
      elif [ "$module" = 3 ] && [ -n "$h" ] && [ "$(git rev-list --count "$work_first..$h^")" -gt 0 ]; then
        problem "$WORK has commits between clip 1.5's and clip 2.6's that the course doesn't make. Run: bash .github/course/setup.sh --module 2, then redo clip 2.6."
      elif [ "$module" = 3 ] && [ -z "$h" ]; then
        problem "$WORK doesn't have the repo hook from clip 2.6. Do clip 2.6 first."
      elif [ "$module" = 3 ] && [ "$(git rev-list --count "$h..$WORK")" -gt 0 ]; then
        git reset --quiet --hard "$h" && did "Removed commits made after clip 2.6"
      fi
    fi
    [ -f .secrets/.env ] && [ -f .secrets/customers.csv ] \
      || { bash "$secrets_writer" && did "Wrote the fake secrets in .secrets/ (they were missing)"; }
    ;;
esac

# Local copy of the prepared branch matches GitHub (3.3 switches to it).
if has_branch "$PREPARED" && [ "$(git rev-parse "$PREPARED")" = "$(git rev-parse "origin/$PREPARED" 2>/dev/null)" ]; then :
elif [ "$(git branch --show-current)" != "$PREPARED" ]; then
  git branch --quiet -f --track "$PREPARED" "origin/$PREPARED" 2>/dev/null \
    && did "Made your local $PREPARED match GitHub" \
    || problem "Couldn't update your local $PREPARED. If a worktree uses it, close that session in the app, then run this again."
fi

# Packages, only if they're missing or out of date.
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm ci --silent >/dev/null 2>&1 && did "Installed packages (npm ci), because they were out of date. If npm start is running, restart it" || problem "npm ci failed. Run it yourself to see why."
fi

# ---- 4. Report --------------------------------------------------------------------
printf '\n'
if [ ${#done_lines[@]} -eq 0 ] && [ "$problems" -eq 0 ]; then
  echo "  Nothing needed changing. Your clone and GitHub were already where Module $module starts."
else
  for l in ${done_lines[@]+"${done_lines[@]}"}; do printf '  ✓  %s\n' "$l"; done
fi
for l in ${problem_lines[@]+"${problem_lines[@]}"}; do printf '  !  %s\n' "$l"; done

ruleset=$(gh api "repos/$repo/rulesets" --jq '.[] | select(.name == "Protect main") | .id' 2>/dev/null | head -n 1)
bypass=$([ -n "$ruleset" ] && gh api "repos/$repo/rulesets/$ruleset" --jq '.bypass_actors | length' 2>/dev/null)

case "$module" in
  1)
    todo+=(
      "Copilot app: if you got as far as Module 2: Settings > Repositories > globomantics-notes-demo > Sandbox. Turn Sandbox new sessions off and clear the Denied list."
      "Copilot app: delete every session under globomantics-notes-demo in the sidebar (right-click it, then Delete), including the tag filtering session from an earlier run (Copilot names it, like Tag-based notes filtering)."
      "Copilot app: remove globomantics-notes-demo from the sidebar. Clip 1.1 adds it back."
      "Notes app (npm start, then http://localhost:4200): click Reset sample notes."
    ) ;;
  2)
    todo+=(
      "Copilot app: in the sidebar, keep the tag filtering session (your Module 1 session, 1.2 to 1.5; its name varies; clip 2.2 points at it). Delete any session from an earlier Module 2 run, like Run config check or GitHub issue retrieval."
      "Copilot app: Customize > Installed lists the GitHub MCP server (HTTP, with your token). Clip 2.3 uses it. Setup is SETUP.md step 5."
    ) ;;
  3)
    todo+=(
      "Copilot app: in the sidebar, keep the tag filtering session (your Module 1 session, 1.2 to 1.5; its name varies; no Module 3 clip opens it) and your Module 2 sessions (names vary, like GitHub issue retrieval). Delete any session from an earlier Module 3 run, like Switch git branch (named Add tag filtering once clip 3.5 opens its pull request), and Config check from clip 1.1 if it's still there (it holds the printed secrets)."
    )
    if [ -z "$ruleset" ]; then
      todo+=("github.com: the Protect main rule is missing, so clip 3.5's merge won't be blocked. Run: bash .github/course/setup.sh")
    elif [ "${bypass:-0}" != 0 ]; then
      todo+=("github.com, before clip 3.5: Settings > Rules > Rulesets > Protect main. Remove everyone under Bypass list, or the merge isn't blocked.")
    fi ;;
esac

todo+=("Copilot app: every new session in this course runs in your clone. When you start one, click the branch under the prompt box and check New worktree is off.")

printf '\nYour checklist (the script can'"'"'t do these for you):\n'
for t in ${todo[@]+"${todo[@]}"}; do printf '  [ ] %s\n' "$t"; done

# Same check as setup.sh --check for the module's first clip, so there's nothing else to run.
first="$module.1"
check_out=$(bash .github/course/check-clip.sh "$first") || problems=$((problems + 1))
printf '%s\n' "$check_out" | sed '/^Ready for clip/d; /thing(s) to fix above before clip/d'

printf '\n'
if [ "$problems" -eq 0 ]; then
  echo "You're ready for Module $module. Start clip $first."
else
  echo "Fix what's marked ! or WARN above, then run this again."
fi
[ "$problems" -eq 0 ]

}
main "$@"
