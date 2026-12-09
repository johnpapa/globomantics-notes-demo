#!/usr/bin/env bash
# Checks that your clone is where a clip expects it to be, before you start that clip.
#
# Run it from the root of your clone:   bash .github/course/setup.sh --check 3.3
# (or directly:                         bash .github/course/check-clip.sh 3.3)
#
# It only looks. It never changes your files, your branches, or anything on GitHub.
# It can't see inside the Copilot app, so it ends with the app settings to check by eye.

set -uo pipefail

clip=${1:-}
case "$clip" in
  1.[1-5]|2.[1-6]|3.[1-5]) ;;
  *) echo "Which clip? Use a clip number from 1.1 to 3.5, like: bash .github/course/setup.sh --check 3.3"; exit 1 ;;
esac

problems=0
ok()   { printf '  OK    %s\n' "$1"; }
warn() { printf '  WARN  %s\n' "$1"; problems=$((problems + 1)); }
look() { printf '  [ ]   %s\n' "$1"; }

top=$(git rev-parse --show-toplevel 2>/dev/null) && cd "$top" \
  || { echo "  FAIL  Run this from inside your clone of globomantics-notes-demo."; exit 1; }

WORK=my/tag-filtering               # the branch clip 1.5 commits on
PREPARED=teammate/tag-filtering   # the branch that came with the repo (clips 3.3 to 3.5)
HOOK=.github/hooks/protect-sensitive.json
FIXTURE=src/app/notes/testing/note-fixtures.ts

branch=$(git branch --show-current)
dirty=$(git status --porcelain)
has_branch() { git rev-parse --verify --quiet "refs/heads/$1" >/dev/null; }

on_branch() {
  if [ "$branch" = "$1" ]; then ok "On branch $1"; else warn "On branch ${branch:-(none)}, but this clip starts on $1. $2"; fi
}
clean_tree() {
  if [ -z "$dirty" ]; then ok "Nothing uncommitted"; else warn "There are uncommitted changes, and this clip starts with none. $1"; fi
}
no_work_branch() {
  if has_branch "$WORK"; then
    warn "A local $WORK branch is left from an earlier run, so clip 1.5 can't create it. Start over: bash .github/course/setup.sh --module 1"
  else
    ok "No $WORK branch yet (clip 1.5 creates it)"
  fi
}
secrets_there() {
  if [ -f .secrets/.env ] && [ -f .secrets/customers.csv ]; then ok "Fake secrets are in .secrets/"
  else warn ".secrets/ is missing. Run: bash .github/course/setup.sh"; fi
}
hook_committed() {
  if git cat-file -e "HEAD:$HOOK" 2>/dev/null; then ok "The repo hook from clip 2.6 is committed"
  else warn "The repo hook from clip 2.6 isn't committed on this branch ($HOOK)."; fi
}
hook_absent() {
  if [ -e "$HOOK" ]; then warn "$HOOK is already there, and clip 2.6 adds it on camera. Undo that commit or delete the file first."
  else ok "No repo hook yet (clip 2.6 adds it)"; fi
}
work_committed() {
  # Clip 1.5 makes one commit on $WORK, and clip 2.6 adds one more (the hook).
  # Anything else (say, from a stray prompt in an old session) shows here.
  if ! has_branch "$WORK" || [ "$(git rev-list --count "origin/main..$WORK" 2>/dev/null || echo 0)" -lt 1 ]; then
    warn "$WORK doesn't have the commit from clip 1.5. Clips 1.2 to 1.5 make it."; return
  fi
  first=$(git rev-list --reverse "origin/main..$WORK" | head -n 1)
  hook=$(git log --reverse --format=%H --diff-filter=A "origin/main..$WORK" -- "$HOOK" | head -n 1)
  extra=$(git log --format='%H %h %s' "$first..$WORK" | grep -v "^${hook:-none} " | cut -d' ' -f2- || true)
  if [ -z "$extra" ]; then
    ok "$WORK has the tag filtering commit from clip 1.5 ($(git log -1 --format=%s "$first"))"
  else
    warn "$WORK has commits after clip 1.5's that the course doesn't make: $(printf '%s' "$extra" | paste -sd ';' -). Run: bash .github/course/setup.sh --module 2 (it removes them; redo clip 2.6 after if you've recorded it)"
  fi
  if ! git merge-base --is-ancestor origin/main "$WORK" 2>/dev/null; then
    warn "$WORK is behind main, so its course scripts are older. Run: bash .github/course/setup.sh --module ${clip%%.*}"
  fi
}
prepared_ready() {
  git fetch --quiet origin 2>/dev/null || warn "Couldn't reach GitHub to check $PREPARED."
  if ! git rev-parse --verify --quiet "origin/$PREPARED" >/dev/null; then
    warn "$PREPARED isn't on GitHub. Run: bash .github/course/setup.sh"; return
  fi
  ahead=$(git rev-list --count "origin/main..origin/$PREPARED"); behind=$(git rev-list --count "origin/$PREPARED..origin/main")
  if [ "$ahead" = "1" ] && [ "$behind" = "0" ]; then ok "$PREPARED on GitHub is its one prepared commit on top of main"
  else warn "$PREPARED on GitHub is $ahead ahead and $behind behind main (it should be 1 and 0). Run: bash .github/course/setup.sh --retake 3.3"; fi
  if has_branch "$PREPARED" && [ "$(git rev-parse "$PREPARED")" = "$(git rev-parse "origin/$PREPARED")" ]; then
    ok "Your local $PREPARED matches GitHub"
  else
    warn "Your local $PREPARED doesn't match GitHub. Run: bash .github/course/setup.sh --retake 3.3"
  fi
}
gh_repo() {
  git remote get-url origin 2>/dev/null | sed -E 's#^(https://[^/]+/|git@[^:]+:|ssh://git@[^/]+/)##; s#\.git$##'
}
no_open_prs() {
  repo=$(gh_repo)
  count=$(gh api "repos/$repo/pulls?state=open&per_page=100" --jq length 2>/dev/null) || { warn "Couldn't ask GitHub about open pull requests (is gh signed in?)."; return; }
  if [ "$count" = "0" ]; then ok "No open pull requests"
  else warn "$count pull request(s) already open, left from an earlier run. Run: bash .github/course/setup.sh --retake 3.3"; fi
}
merge_rule() {
  repo=$(gh_repo)
  id=$(gh api "repos/$repo/rulesets" --jq '.[] | select(.name == "Protect main") | .id' 2>/dev/null | head -n 1)
  if [ -z "$id" ]; then warn "The Protect main rule is missing, so the merge won't show as blocked. Run: bash .github/course/setup.sh"; return; fi
  if [ "$(gh api "repos/$repo/rulesets/$id" --jq .enforcement 2>/dev/null)" = "active" ]; then ok "The Protect main rule is active"
  else warn "The Protect main rule isn't active. Settings > Rules > Rulesets > Protect main."; fi
  bypass=$(gh api "repos/$repo/rulesets/$id" --jq '.bypass_actors | length' 2>/dev/null)
  if [ "${bypass:-0}" = "0" ]; then ok "Nobody can bypass it"
  else warn "Its bypass list isn't empty, so the PR's Merge pull request button will offer a bypass. Settings > Rules > Rulesets > Protect main > remove everyone under Bypass list."; fi
}
can_push() {
  if GIT_TERMINAL_PROMPT=0 GCM_INTERACTIVE=never git push --dry-run --quiet origin refs/remotes/origin/main:refs/heads/main >/dev/null 2>&1; then
    ok "Git can push to your copy"
  else
    warn "Git can't push to your copy. Run: gh auth setup-git"
  fi
}

ASK="Tool permissions: Always ask"
SANDBOX_OFF="Sandbox: Sandbox new sessions off, Denied empty, all four switches on"
SANDBOX_LOCKED="Sandbox: Sandbox new sessions on, .secrets under Denied, Outbound internet and both credentials off"
SANDBOX_OPEN="Sandbox: Sandbox new sessions on, .secrets under Denied, Outbound internet and both credentials on"
M1_SESSION="The tag filtering session (your Module 1 session, 1.2 to 1.5; its name varies) is in the sidebar"

printf '\nBefore clip %s\n' "$clip"
case "$clip" in
  1.1|1.2)
    on_branch main "Start over: bash .github/course/setup.sh --module 1"
    clean_tree "Start over: bash .github/course/setup.sh --module 1"
    no_work_branch; secrets_there
    if [ "$clip" = "1.1" ]; then
      config_output=$(node scripts/check-config.mjs 2>/dev/null || true)
      if printf '%s' "$config_output" | grep -q FAKE_API_KEY; then ok "The config check prints the fake values"
      else warn "npm run check-config doesn't print the fake values. Run: bash .github/course/setup.sh"; fi
      eye=("globomantics-notes-demo is NOT in the app's sidebar yet (this clip adds it)" "$ASK" "A browser tab is open on your copy's Code page")
    else
      eye=("$ASK" "$SANDBOX_OFF" "Start a new session in this clip, and keep it through 1.5")
    fi ;;
  1.3|1.4)
    on_branch main "Clips 1.2 to 1.5 start on main."
    clean_tree "Nothing is built until clip 1.4."
    no_work_branch
    eye=("$M1_SESSION, in Plan mode, with the plan in the Plan panel" "$ASK") ;;
  1.5)
    on_branch main "Clip 1.5 is the one that makes the $WORK branch."
    no_work_branch
    if printf '%s\n' "$dirty" | grep -q ' src/'; then ok "Clip 1.4's changes are in src/, not committed yet"
    else warn "There are no uncommitted changes in src/. Clip 1.4 makes them, and this clip commits them."; fi
    eye=("$M1_SESSION, in Interactive mode, showing Copilot's summary from 1.4" "$ASK") ;;
  2.1|2.2)
    on_branch "$WORK" "Clip 1.5 leaves you on it."
    clean_tree "Clip 1.5 commits everything."
    work_committed; secrets_there
    if [ "$clip" = "2.1" ]; then eye=("$ASK (clip 1.5 ends by setting it back)" "$SANDBOX_OFF")
    else eye=("$ASK" "$SANDBOX_LOCKED" "$M1_SESSION (step 4 points at it)"); fi ;;
  2.3|2.4)
    on_branch "$WORK" "Clip 1.5 leaves you on it."
    clean_tree "Nothing in Module 2 changes files before clip 2.6."
    if [ "$clip" = "2.3" ]; then eye=("$ASK" "$SANDBOX_LOCKED" "Customize > Installed lists the GitHub MCP server as HTTP, with your real token")
    else eye=("$ASK" "$SANDBOX_LOCKED" "The issue session from clip 2.3 is open" "github.com is signed in, and it asked for your password already today"); fi ;;
  2.5)
    ok "Nothing in your clone matters for this clip (slides and github.com)"
    eye=("Deck m2 is on the Who controls what slide") ;;
  2.6)
    on_branch "$WORK" "Clip 1.5 leaves you on it."
    clean_tree "This clip commits the hook, so start with nothing else waiting."
    hook_absent
    if [ -f .github/course/protect-sensitive.json ]; then ok "The hook file to copy is in .github/course/"
    else warn ".github/course/protect-sensitive.json is missing. Pull the latest main."; fi
    eye=("$ASK" "$SANDBOX_LOCKED" "The issue session from clip 2.3 is open") ;;
  3.1)
    on_branch "$WORK" "Module 3 picks up the branch from clip 1.5."
    clean_tree "Clip 2.6 commits the hook."
    work_committed; hook_committed
    eye=("$ASK" "$SANDBOX_LOCKED" "Start a new session in this clip, and keep it through 3.2") ;;
  3.2)
    on_branch "$WORK" "Clip 3.1 starts its session on this branch."
    if [ -n "$dirty" ]; then ok "Clip 3.1's dark mode changes are there to clean up"
    else warn "Nothing is uncommitted. Clip 3.1 should have left dark mode changes behind for this clip to undo."; fi
    eye=("The 3.1 session, stopped at the end of 3.1") ;;
  3.3)
    on_branch "$WORK" "Clip 3.2 ends on it. If you're retaking 3.3 to 3.5: bash .github/course/setup.sh --retake 3.3"
    clean_tree "The branch switch in this clip fails otherwise. Use the extra 3.2 prompt in PROMPTS.md, or: bash .github/course/setup.sh --retake 3.3"
    prepared_ready; no_open_prs
    eye=("$ASK" "$SANDBOX_LOCKED (this clip opens it up, before the session starts)" "Start a new session in this clip, and keep it through 3.5") ;;
  3.4)
    on_branch "$PREPARED" "Clip 3.3 switches to it."
    clean_tree "Clip 3.3 only reads."
    if grep -q 'globomantics-demo-0000' "$FIXTURE" 2>/dev/null; then ok "The test fixture still has the copied data for the review to find"
    else warn "$FIXTURE doesn't have the copied data any more. Run: bash .github/course/setup.sh --retake 3.3"; fi
    eye=("The 3.3 session is open" "$ASK") ;;
  3.5)
    on_branch "$PREPARED" "Clips 3.3 to 3.5 run on it."
    if printf '%s\n' "$dirty" | grep -q 'note-fixtures.ts'; then ok "Clip 3.4's fix to the test fixture is there, not committed yet"
    else warn "The fix from clip 3.4 isn't waiting to be committed. This clip commits and pushes it."; fi
    no_open_prs; merge_rule; can_push
    eye=("The 3.3 session (also used in 3.4) is open" "$ASK" "$SANDBOX_OPEN (the push needs both credentials on)" "Deck m3 is ready on the How hard is it to get around? slide") ;;
esac

printf '\nCheck by eye in the Copilot app (the script can'"'"'t see these)\n'
for line in "${eye[@]}"; do look "$line"; done

printf '\n'
if [ "$problems" -eq 0 ]; then echo "Ready for clip $clip."; else echo "$problems thing(s) to fix above before clip $clip."; fi
[ "$problems" -eq 0 ]
