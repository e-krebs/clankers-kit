#!/usr/bin/env bash
# SessionStart hook: surface the resolved workflow profile (org template + repo override) for
# this cwd as additionalContext, so skills can read the rows straight from context instead of
# re-reading the files. When nothing resolves, nudge once per repo to run /workflow-profile,
# then stay quiet (a ".asked/<key>" marker records the nudge). Before that, it copies scripts/ to
# ~/.agents/workflow-profiles/bin/ whenever a copy is absent or differs (code: fixes propagate).
#
# Fails open everywhere: bad/missing stdin, a subagent session, a cwd outside any git repo, or
# any resolution error all just exit 0 with no output.
# codex: yes

hooks_lib="${AGENTS_HOOKS_LIB:-$(dirname "${BASH_SOURCE[0]}")/../../../hooks/lib}"
[ -f "$hooks_lib/hook-log.sh" ] || hooks_lib="$HOME/.claude/hooks/lib"
# shellcheck source=../../../hooks/lib/hook-log.sh
source "$hooks_lib/hook-log.sh"

skill_dir="$(dirname "${BASH_SOURCE[0]}")/.."

bin_dir="${AGENTS_WORKFLOW_BIN:-$HOME/.agents/workflow-profiles/bin}"
if mkdir -p "$bin_dir" 2>/dev/null; then
  for f in "$skill_dir"/scripts/*.sh; do
    dest="$bin_dir/${f##*/}"
    cmp -s "$f" "$dest" && continue
    cp "$f" "$dest.tmp.$$" 2>/dev/null && chmod +x "$dest.tmp.$$" && mv -f "$dest.tmp.$$" "$dest" \
      && hook_log seed "bin:${f##*/}"
    rm -f "$dest.tmp.$$" 2>/dev/null
  done
fi

input=$(jq -c 'select(type == "object")' 2>/dev/null) || exit 0
[ -n "$input" ] || exit 0                        # empty stdin, null or a scalar: nothing to act on

HOOK_SESSION=$(printf '%s' "$input" | jq -r '.session_id // empty' 2>/dev/null)

agent_id=$(printf '%s' "$input" | jq -r '.agent_id // empty' 2>/dev/null)
[ -z "$agent_id" ] || exit 0

cwd=$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)
[ -n "$cwd" ] || cwd=$PWD
[ -d "$cwd" ] || exit 0

is_repo=$(command cd "$cwd" 2>/dev/null && git rev-parse --is-inside-work-tree 2>/dev/null)
[ "$is_repo" = "true" ] || exit 0

resolver="${AGENTS_WORKFLOW_RESOLVER:-$skill_dir/scripts/resolve-profile.sh}"
[ -f "$resolver" ] || exit 0
# shellcheck source=../scripts/resolve-profile.sh
source "$resolver" || exit 0
resolve_profile "$cwd"

if profile_resolved; then
  context=$(profile_context)

  hook_log nudge resolved
  jq -nc --arg ctx "$context" '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:$ctx}}'
  exit 0
fi

marker="$PROFILES_DIR/.asked/$PROFILE_KEY"
[ -e "$marker" ] && exit 0

mkdir -p "$PROFILES_DIR/.asked" 2>/dev/null
: > "$marker" 2>/dev/null

if [ "$PROFILE_KIND" = "remote" ]; then
  msg="No workflow profile for ${PROFILE_OWNER}/${PROFILE_REPO} (remote). Run /workflow-profile to configure it; suggested org template: ${PROFILE_OWNER}.md."
else
  msg="No workflow profile for ${PROFILE_REPO} (no remote). Run /workflow-profile to configure it as repos/${PROFILE_REPO}.md."
fi

hook_log nudge unresolved
jq -nc --arg ctx "$msg" '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:$ctx}}'
exit 0
