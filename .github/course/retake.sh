#!/usr/bin/env bash
# Puts your clone back where a clip starts, so you can record or try that clip again.
#
# Run it from the root of your clone:   bash .github/course/setup.sh --retake 1.4
# (or directly:                         bash .github/course/retake.sh 1.4)
#
# It changes only what that clip changed, and it never reinstalls packages, so the
# app can keep running (npm start). If it's about to throw work away, it says what
# and asks you to type yes first. Add --yes to skip the question.
# It can't reach the Copilot app, so it ends with the one or two things to do there.
# Clips 3.3 to 3.5 are handled by setup.sh itself (--retake 3.3).

set -uo pipefail

# Everything runs inside main(), so bash reads the whole file before it starts.
main() {

clip=${1:-}
ASSUME_YES=${2:-false}
case "$clip" in
  1.[1-5]|2.[1-6]|3.[12]) ;;
  *) echo "Which clip? Use a clip number from 1.1 to 3.5, like: bash .github/course/setup.sh --retake 1.4"; exit 1 ;;
esac

WORK=my/tag-filtering
HOOK=.github/hooks/protect-sensitive.json
ISSUE_24="Work started on tag filtering"

problems=0
did()     { printf '  ✓  %s\n' "$1"; }
problem() { printf '  !  %s\n' "$1"; problems=$((problems + 1)); }
stop()    { printf '\n  !  %s\n' "$1"; exit 1; }
todo=()

top=$(git rev-parse --show-toplevel 2>/dev/null) && cd "$top" \
  || stop "Run this from inside your clone (cd ~/_git/globomantics-notes-demo first)."
has_branch() { git rev-parse --verify --quiet "refs/heads/$1" >/dev/null; }
confirm() {  # $1: what gets thrown away
  printf '\n  This throws away: %s\n' "$1"
  if [ "$ASSUME_YES" = true ]; then echo "  (--yes given, so not asking)"; return; fi
  [ -t 0 ] || stop "This needs you to type yes. Run it in a terminal, or add --yes."
  read -r -p "  Type yes to go ahead: " answer
  [ "$answer" = yes ] || { echo "  Canceled. Nothing was changed."; exit 1; }
}
discard_uncommitted() {
  git reset --quiet --hard && git clean -fdq \
    && did "Threw away uncommitted changes and new files" \
    || problem "Couldn't discard local changes."
}

case "$clip" in
  1.2|1.4|1.5) start=1.2 ;;
  3.1|3.2)     start=3.1 ;;
  *)           start=$clip ;;
esac
printf '\nBack to the start of clip %s\n' "$start"
[ "$start" != "$clip" ] && echo "  (clip $clip is retaken from clip $start, because they share one session)"

case "$start" in
  1.1)
    did "Nothing to undo in your clone"
    todo+=("Copilot app: remove globomantics-notes-demo from the sidebar (right-click it, Remove repository). Step 3 adds it back on camera."
           "Redo from step 3 (steps 3 to 6).") ;;
  1.2)
    lose=""
    [ -n "$(git status --porcelain)" ] && lose="uncommitted changes"
    has_branch "$WORK" && lose="${lose:+$lose, and }the local $WORK branch with its commit"
    if [ -n "$lose" ]; then
      confirm "$lose"
      discard_uncommitted
      if [ "$(git branch --show-current)" != main ]; then
        git switch --quiet main && did "Switched to main" || problem "Couldn't switch to main."
      fi
      if has_branch "$WORK"; then
        git branch --quiet -D "$WORK" && did "Deleted local branch $WORK (clip 1.5 creates it again)" \
          || problem "Couldn't delete $WORK. If a worktree uses it, delete that session in the app first."
      fi
    else
      did "Nothing to undo in your clone"
    fi
    todo+=("Copilot app: delete the tag filtering session from 1.2, whatever Copilot named it (right-click it, Delete)."
           "Copilot app: Tool permissions back to Always ask."
           "Notes app in the browser: click Reset sample notes, then Reset.") ;;
  1.3|2.5)
    did "Nothing to undo. This clip changes nothing." ;;
  2.1)
    did "Nothing to undo in your clone"
    todo+=("Copilot app: Settings > Repositories > globomantics-notes-demo > Sandbox. Remove .secrets from Denied, turn the three switches on, and turn Sandbox new sessions off.") ;;
  2.2)
    did "Nothing to undo in your clone"
    todo+=("Copilot app: delete the session you started in step 1. Leave the sandbox as it is.") ;;
  2.3)
    did "Nothing to undo in your clone"
    todo+=("Copilot app: delete the session you started in step 4 (its name varies, like GitHub issue retrieval)."
           "Copilot app: in the Sandbox settings, turn Outbound internet, Git credentials and GitHub CLI credentials off again.") ;;
  2.4)
    repo=$(git remote get-url origin 2>/dev/null | sed -E 's#^(https://[^/]+/|git@[^:]+:|ssh://git@[^/]+/)##; s#\.git$##')
    stray=$(gh issue list --repo "$repo" --state open --json number,title \
      --jq ".[] | select(.title == \"$ISSUE_24\") | .number" 2>/dev/null)
    if [ -n "$stray" ]; then
      for n in $stray; do
        problem "Issue #$n was created by mistake. Delete it: https://github.com/$repo/issues/$n (Delete issue, bottom right)."
      done
    else
      did "No issue was created by mistake"
    fi
    todo+=("github.com: check no token was generated (Settings > Developer settings > Fine-grained tokens)."
           "Record again in the same session.") ;;
  2.6)
    last=$(git log -1 --format=%H)
    added=$(git log -1 --format=%H --diff-filter=A -- "$HOOK" 2>/dev/null)
    if [ -n "$added" ] && [ "$last" = "$added" ]; then
      confirm "the last commit ($(git log -1 --format='%h %s')), which added the repo hook"
      git reset --quiet --hard HEAD~1 && did "Undid the hook commit (clip 2.6 makes it again)" \
        || problem "Couldn't undo the hook commit."
    elif git cat-file -e "HEAD:$HOOK" 2>/dev/null; then
      problem "The hook is committed, but it isn't the last commit, so this won't guess. Use: bash .github/course/setup.sh --module 2"
    else
      did "The hook isn't committed"
    fi
    if [ -e .github/hooks ] && [ -z "$(git ls-files .github/hooks)" ]; then
      rm -r .github/hooks && did "Removed the uncommitted .github/hooks folder"
    fi
    todo+=("Copilot app: delete the session you started in step 2.") ;;
  3.1)
    if [ -n "$(git status --porcelain)" ]; then
      confirm "uncommitted changes (the dark mode work from clip 3.1)"
      discard_uncommitted
    else
      did "Nothing uncommitted"
    fi
    todo+=("Copilot app: delete the session from your last 3.1 take (right-click it, Delete). Leave the tag filtering session from Module 1 alone. Clip 3.1 starts a new session on camera; record 3.2 in that same session.") ;;
esac

if [ ${#todo[@]} -gt 0 ]; then
  printf "\nYour checklist (the script can't reach the Copilot app):\n"
  for t in "${todo[@]}"; do printf '  [ ] %s\n' "$t"; done
fi
bash .github/course/check-clip.sh "$start"
[ "$problems" -eq 0 ]
}
main "$@"
