---
name: pr-merge
description: >-
  Merge an approved PR the way the repo's workflow profile prescribes: squash, delete the
  branch, move the linked ticket to Done, restack dependants. Use when the user says merge the
  PR, land it, or ship it once approved. Not for creating a PR, watching CI, or resolving
  conflicts.
---

# pr-merge

The landing gate. It reads the repo's merge habits from the workflow profile, gathers the PR's
real state, offers the merge and the tracker move in one declinable gate, then executes. A PR
that cannot land gets one line naming the blocker, and nothing else.

A PR that belongs to a `gh stack` lands differently, and step 2 decides it, from the local stack
metadata first and the PR graph second. Wherever a step routes to **the stacked path**, run no
further command until you have read [references/gh-stack-merge.md](references/gh-stack-merge.md)
in full, then follow it: it replaces steps 3 and 4 and adds a restack. Beyond step 2's queries it
is the only source for `gh stack` invocations. Treat any others you recall from memory as wrong.
The steps below are the lone-PR path.

## Steps

1. Read the workflow profile: the rows the session-start hook injected into context, else the
   table `bash ~/.agents/workflow-profiles/bin/resolve-profile.sh --rows` prints. Four rows
   matter: Commit policy, PR shape, Ticket system, Default branch. Commit policy
   `direct commits to main`, or PR shape `n/a`, means this repo has no PR flow: say so and stop.
   Default branch is the trunk step 2 compares a base against.
   Done when those four rows are in hand, or the no-PR-flow exit has fired.
2. Gather PR state, read-only:
   `gh pr view [<number>|<url>|<branch>] --json number,title,state,isDraft,reviewDecision,mergeable,mergeStateStatus,statusCheckRollup,headRefName,baseRefName,body,url --jq '.statusCheckRollup |= [.[] | {name: (.name // .context), result: ((.conclusion // "") as $c | if $c != "" then $c else (.state // .status) end)} | select(.result | IN("SUCCESS","SKIPPED","NEUTRAL") | not)]'`.
   The filter keeps only failing or pending checks, so an empty `statusCheckRollup` is all green.
   With no argument it resolves the current branch, and that PR is the only candidate: no PR
   for it, or one already `MERGED` / `CLOSED`, ends the run in one line, without hunting for
   another open PR to land.

   Then **read the local stack metadata first**:
   `bash ~/.agents/workflow-profiles/bin/gh-stack-lookup.sh --pr <number>`.
   It reads `gh stack`'s own file from the git common dir, keyed by PR number, so it answers
   from any branch and from a linked worktree. Its exit code is the membership state, and these
   three words mean the same thing everywhere in this skill:
   - **exit 0, present.** The lookup prints one line per stack that lists this PR, members bottom
     to top. Take
     the stacked path from M1 with that line as the member list. Two lines mean the PR sits in
     two stacks: ask which before M1. The GitHub queries below cannot give this signal: a top
     member whose parents all merged has no dependants and a base equal to the trunk.
   - **exit 3 or 4, absent.** The file lists nothing for this PR, or the repo has no metadata
     file. Pick the path with the GitHub queries below, unchanged.
   - **exit 5 or 2, unknown.** The file exists but did not parse, or the call was malformed.
     Say so and **ask before any `gh pr merge`**, because the file proves the repo uses
     `gh stack`. Unknown never routes as absent.
   - **exit 127, unknown.** The script or `jq` is missing. Say the profile's resolver scripts are
     missing, in one line, then pick the path with the GitHub queries below; step 4's refusal
     stays the backstop.

   On absent, on unknown once the user chose to proceed, or with the script missing, **pick the
   path** with one query:
   `gh pr list --state open --base <headRefName> --json number,url,headRefName,baseRefName,isCrossRepository`.
   **It has to run here**, because GitHub retargets a stacked PR's dependants about two seconds after the
   parent merges, so a post-merge query finds nothing.
   - **Empty.** Read this PR's own `baseRefName`, which step 2 already has. A base equal to the
     Default branch row means a lone PR. Follow steps 3 and 4 below, and nothing about stacks reaches
     the user.
   - **Empty, and `baseRefName` is not the Default branch.** This PR sits on something, and the
     query proves only that nothing sits **above** it, while `gh stack merge` lands every member
     **below** the PR named. One more query settles it:
     `gh pr list --state open --head <baseRefName> --json number,url`. A row means the base is
     itself an open PR, so a chain runs below this one: take the stacked path from M1 with an
     empty restack set and let its own membership check settle the rest. No row
     means the base is an ordinary branch, most often a release branch, so take the lone-PR
     path below. The query failing takes the lone-PR path too, with one line saying the
     chain check did not run.
   - **Non-empty.** Take the stacked path.
   Done when the lookup's exit is recorded, that JSON is in hand and the path is picked, or the
   one-line exit fired.
3. Judge, then gate. A PR is blocked by any of: `isDraft` true; `reviewDecision`
   `CHANGES_REQUESTED`, or not `APPROVED` when PR shape names a CODEOWNERS review; a failing or
   still-pending `statusCheckRollup`; `mergeable` `CONFLICTING`; `mergeStateStatus` `DIRTY`,
   `BEHIND` or `BLOCKED`. If blocked, report that one blocker in a single line and stop. If
   clear, make one declinable offer through the harness's question tool, else as numbered questions in
   prose: the merge method PR shape prescribes plus the branch deletion as the first question,
   and, when Ticket system is not `none` and no other open PR carries the ticket, the ticket's
   move to the Done state as a second, independently declinable one. Read the ticket's current
   status per the profile's `## Tracker rules` first. A ticket already Done gets no move question.
   One search settles the open-PR check, the
   ID as the profile's `## Tracker rules` resolve it and `<owner/repo>` from the PR's own `url`,
   dropping the PRs this merge will land, which here is this PR alone:
   `gh pr list --repo <owner/repo> --search "<TICKET-ID> in:title,body" --state open --json number,url`
   If any row comes back, offer the merge alone, name those PRs in one line, and say the Done move is there on
   request. If no ID resolves, skip the search and the ticket question. If the search fails, ask
   both questions and say the sibling check did not run. Done when each question is accepted or
   declined, or the blocker line is out.
4. Execute in order. `gh pr merge <n> --squash --delete-branch` when PR shape says squash,
   `--merge --delete-branch` otherwise; `-d` removes the local branch as well as the remote one.
   Re-read `gh pr view <n> --json state,mergeCommit`. Only when it reads `MERGED` and the move
   was accepted, transition the ticket using the `## Tracker rules` section of the profile's org
   file for the mechanics and the Done state name; a queued or failed merge moves nothing. Done
   when the report names the merge SHA, the deleted branch, and the ticket's new state or why
   it did not move, or when it says the merge is queued and the ticket untouched.

   A merge that comes back `GraphQL: This pull request is part of a stack and must be merged
   using the asynchronous merge REST API` is not an error: GitHub is saying this PR is stacked
   even though step 2 found nothing above it. Take the stacked path from M1 before any further
   merge attempt.

## Gotchas

- `mergeStateStatus` separates the red flavours: `BLOCKED` is an unsatisfied branch-protection
  rule (missing approval, required check), `BEHIND` is a base that moved on, `DIRTY` a real
  conflict. The blocker line names which one, and the fix belongs to the user.
- `mergeable` reads `UNKNOWN` for a few seconds after a push while GitHub recomputes it. Re-read
  once after a short pause before calling it blocked.
- Branch protection can queue a merge rather than apply it: the command returns, yet `state`
  stays `OPEN` until the queue lands the PR. Report it as queued and stop there.
- A protection rule that refuses the merge hands the PR back to the user; `--admin` stays out
  of this flow.
- `gh pr list --search` indexes a freshly-opened PR seconds late, and it reads only titles and
  bodies in this one repo, so a sibling opened moments ago, keyed only in its branch name, or
  living in another repo all read as absent. Re-run the search, or move the ticket by hand, when
  one of those is in play.
