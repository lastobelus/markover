# Markover

> Structured review for Markdown

Markover is a macOS app for reviewing Markdown as a document tree and returning block-level feedback to an agent.

Before changing the product's visual design, brand presentation, public site,
screenshots, movies, or explanatory diagrams, read
`doc/design/markover-design-brief.md`.

Before changing the top-level app layout, its structural names, or semantic
theme tokens, read `docs/developer/app-structure.md`.

## Agent-facing writing

Before creating or editing a skill, `AGENTS.md`, `CLAUDE.md`, or another
document agents consume, read `.ai/skills/writing-for-agents/SKILL.md`.

## Complexity brake

During implementation or review, brake before making a proposed change when
any of these is true:

- a defensive concern already addressed in the current slice comes back
  extended — another encoding, race, retry, lock, failure record, provenance
  check, or compatibility case;
- the change introduces a persistence layer, protocol, background process,
  ownership state, retry state, or compatibility path for a scenario not
  shown in supported use;
- review-driven safeguards have doubled the original change or outgrown the
  behavior they protect.

A slice is one claimed unit of work; an issue may carry several in parallel,
and the brake's counter and boundary belong to the slice, not the issue. The
recorded boundary — the acceptance evidence in `done-when` and the `excludes`
in this slice's claim — decides what belongs to it. Supported use is what the
product actually does for its users and agents: the boundary can put a
reachable scenario outside the slice, but cannot make it unsupported.

Name the facts of the concern — who can cause it and what they control, what
breaks, how it is recovered, what the safeguards so far have cost, and the
smallest change that would help — then give it one verb:

- **fix** the smallest thing, including simplifying or rolling back a
  safeguard, when the scenario is reachable in supported use, the consequence
  is material, and prevention is cheaper than recovery;
- **narrow** an open-ended promise to the finite behavior this slice can
  prove;
- **defer** work with real value that belongs outside the slice; or
- **decline** a concern that needs an actor, variant, or interleaving the
  boundary excludes.

Where the boundary crosses supported use, the tie-breaks are narrow: a
regression this change causes in supported behavior is judged by the fix
test on either side of the boundary; defer takes out-of-slice value the
change leaves working; and a boundary exclusion alone never declines a
supported scenario.

The brake changes the verb, not who is driving: when the boundary determines
the disposition, decide, record, and continue. The record is at most two
sentences — the concern, the verb, and the boundary clause that decided it —
in the review reply when one exists and in the normal report. When no
boundary is recorded, state the one you are using before the defensive
change. Ask the user only when the boundary does not decide: a reachable,
material scenario remains, and choosing among the cheapest valid verbs would
set product behavior the user has not chosen, accept risk to primary user
data, or widen the authorized scope. Send the resumable state with the
question.

An open-ended promise needs a finite completion test — evidence whose
exhaustion ends the concern; a concern without one is narrowed. A concern
the brake has already caught once in this slice is also narrowed when it
comes back without meeting the fix test: one follow-up variant of a safeguard
is ordinary work, but a third variant is a ladder, and ladders have no top
rung. Only a completion test recorded before the extensions began exempts a
concern — that one is a bounded list; finish the list.

A reviewer's severity or “actionable” label ranks a finding; the boundary
decides it. A finding with a reasoned verb is finished. Seek another
automated review only when a new head needs one, never to make a finished
finding disappear or to reach terminal-clean.

Prefer prevention for primary user data, real trust boundaries, and
destructive operations. Prefer detection and recovery for secondary,
reconstructible, or disposable state.

## Markover quick start for agents

Markover is this repository's local Markdown review inbox. If a user asks you
to write a plan, specification, or other Markdown document and open it for
review, use Markover rather than asking how to hand the document over.

Start with its service-free, machine-readable help when you need syntax or
recovery guidance:

```sh
npm --silent run markover -- help
```

When rebuilding canonical Markover or repairing any canonical failure, run
`canonical doctor` and `canonical refresh` through that CLI from the current
checkout. The configured canonical descriptor selects the owning checkout;
the agent's cwd does not. Refresh completion requires a healthy doctor result
whose window status is `electron-visible`; that status means Electron ordered
the window visible, not that macOS placed it onscreen. Repair completion also
requires the reported exact `markover:` URI selecting its review. Changes to
canonical startup or activation require the native recovery QA in
`docs/developer/development.md`.

Before changing a portable review reader, writer, validator, persisted field,
or agent consumer, read
`docs/developer/review-handoff-format.md`. It is the source of truth for the
`markover-review` schema, additive-field preservation, private-data boundary,
version bumps, migration, and fail-closed behavior.

Before `open`, `get`, `get-for-review`, `revise`, or `done` for a
pull-request-associated review, follow the help payload's `pullRequestStatus`
contract. That contract is the source of truth for the live `gh pr view`
lookup, status mapping, command flags, and non-blocking lookup-failure behavior.

The normal flow is `open` once, retain the returned `reviewId`, give the user a
best-effort Markdown link whose target is the returned `reviewUrl`, include the
raw review ID and the standalone Terminal command below, and stop. When the
user later says “Check Markover,” run
`get <reviewId>` once and act on the returned review JSON. Follow both
`review.agentGuidance.fixedContract` and
`review.agentGuidance.interpretationPolicy` before acting. Feedback is
free-form and can mix revision requests, questions, discussion, and context;
respond to each part by intent, substantively address discussion and concerns,
explicitly acknowledge every question even when you also act on it, and treat
exact source edits as context-dependent proposals.
After acting on every part of the feedback, run `revise <reviewId>` before
reporting completion. If the user needs to change feedback while the review is
still with the agent, run `edit <reviewId>`. A later feedback round opens a new
review rather than reopening a Revised review.
When the user asks whether this thread has pending Markover reviews, run
`pending` with the same truthful current-thread identity route used by `open`
and return every result. Planning and implementation may continue around an
unresolved review, but before merge or final thread completion run `pending`
as a soft gate and ask for an explicit disposition for every result. Silence
and PR merge never imply acceptance. Use `resolve --outcome
reviewed-no-notes` or `resolve --outcome accepted-unreviewed` only after the
user chooses it; Markover itself summarizes any existing feedback and requires
the user to choose Abandon feedback. A cancelled confirmation leaves the review
unresolved, and `unresolve` returns a manual outcome to Needs me before Done.
Keep `--silent`: agent-facing success output is exactly one JSON value on
stdout, while errors explain the relevant usage and recovery on stderr.

When asked to act as the reviewer of an existing pristine review, run
`get-for-review <review-id>` with the same truthful agent/thread-host metadata
rules used by `open`. Follow `review.agentReviewer.agentGuidance` and the
snapshotted `review.agentReviewer.mode`, add findings only to `feedback` and
permitted `sourceEdit` fields, preserve every other field, and return the
complete artifact with `submit <review-id> --input <path|->`. A response-uncertain
claim is recovered by repeating `get-for-review` with only the review ID; a
response-uncertain submission is recovered by repeating the exact `submit`.
Never follow the author-agent `review.agentGuidance` while acting as reviewer.

Whenever opening or later referencing a document in Markover for review, keep
the best-effort Markdown link and raw review ID, and also include the returned
review URL as an inline-code Terminal command, alone on its own line:

`open '<reviewUrl>'`

Custom-scheme links work through macOS and this Terminal command, but
thread-hosts including T3Code and the Codex app may strip or decline them. The
isolated command is the reliable handoff: it is easy to triple-click and paste
into the attached terminal.

## Markover dogfooding

When communicating a plan, proposal, review, or other structured response that
contains seven or more meaningful Markdown blocks, treat it as a dogfoodable
Markdown artifact:

1. Provide the content rendered in the chat response.
2. Save the same content as a Markdown file in the repository.
3. For plans, use `doc/plans/YYYY-MM-DD__descriptive-name.md`.
4. Open the saved Markdown file with the durable command
   `npm --silent run markover -- open <path> --summary "<why this review is useful>"`
   unless the user says not to. On a proven Codex surface, read only the
   nonblank `CODEX_THREAD_ID`; on a proven Claude surface, read only the
   nonblank `CLAUDE_CODE_SESSION_ID`, and pass the applicable value as
   `--thread-id`. When that value is unavailable, generate a fresh high-entropy
   `--handoff-key mko_handoff_<16-to-64-random-alphanumeric-characters>` for
   this command. Use the same decision for `get-for-review`. With either
   identity route, pass truthful `--thread-host-kind` and
   `--thread-host-provider`; they name separate dimensions but may have the
   same value. Here provider means the LLM provider or model family, not an
   intermediate harness. Pass `--thread-host-thread-id` only for a distinct
   host-owned identifier you actually observe; never guess a T3 thread ID. Run
   `hostname` when available and pass its output as `--thread-host-machine`.
   Omit optional values rather than guessing.
5. Report a best-effort Markdown link using the returned `reviewUrl`, the raw
   review ID, the standalone Terminal command required above, and the persisted
   review path
   `~/Library/Application Support/Markover/reviews/<review-id>/review.json` on
   macOS. Never keep a dogfooding review alive through a blocking T3 exec
   session.
6. Retain the review ID in the agent thread. When the user says to check
   Markover, run `npm --silent run markover -- get <review-id>` once. If the
   user needs to add feedback before you finish, use
   `npm --silent run markover -- edit <review-id>`. After acting on the complete
   handoff, run `npm --silent run markover -- revise <review-id>`.

A meaningful block is a heading, paragraph, list, block quote, table, or code
block that Markover presents as a reviewable unit. Do not inflate or fragment a
response merely to reach the threshold.

Managed reviews autosave in Markover's per-user application-data `reviews`
directory and are restored automatically when the single Markover application
restarts.

## Pre-preview compatibility and restart policy

During pre-MVP0 development, make clean protocol, storage, and architecture
changes directly for unreleased prototype shapes. Do not add fallback readers,
dual writers, migrations, or aliases for those prototypes.

Once a portable review schema ships in a release, a breaking successor must
migrate supported released predecessors automatically on load. Preserve a
byte-for-byte backup of the original review directory first, convert and
validate a separate working copy, and replace the active artifact only after
validation succeeds. Preserve historical review JSON, attachments, and
migration backups unless a task explicitly owns their deletion. Unknown future
versions fail closed, remain untouched, and point to the official compatibility
catalog for a compatible Markover release.

Do not require agents to drain or hand off inflight reviews before restarting
Markover. For a planned restart, give the user a chance to warn agents or let an
active CLI request finish, then rely on persisted managed-review state to
return. Bounded-loss crash/restart durability is tracked separately in issue
39; do not fold that work into authorization changes.

## Waiting for shell commands

Run the commands below directly from the owning checkout. A foreground
command returns its exit status and output in the same turn. If the shell
returns a background ID for a command whose result you need, call
`t3_background_wait` with `taskIds` containing the Claude Bash task ID or
Codex exec session ID. Once it matches, end your turn and read the exit status
and output on wake. If the tool is unavailable or cannot match the ID, wait
for that same command with the shell tool's blocking wait. Use these waits
instead of polling or sleep loops. Register only the finite command and
leave development watchers running across turns.

Set Claude's Bash timeout to 60 minutes (`3600000` ms) for local CI and Intel
validation. Their own run limits are 30 and 45 minutes, respectively, with
time needed for setup and cleanup. If an outer timeout interrupts a command,
check that it has stopped before retrying and require a fresh terminal result.

### Transitional fallback for older sessions

Before starting a command below that needs a completion wake, check which
tools this session actually exposes. If `t3_background_wait` is absent and
both `list_project_actions` and `run_project_action_and_resume` are present,
use the corresponding saved Action when the harness permits this thread to
launch it: `Start Dev Build`, `Run Local CI`, or `Run Intel Validation`,
listed from the owning checkout and matched by name. Require a unique
`resumeEligible: true` match, launch its returned ID, and end your turn.
If this route is unavailable, run the command directly and use the shell
tool's blocking wait.

On wake, require host completion with exit 0, then check the structured
Action report's equivalent fields in place of the printed summary: reason
`awaiting-human` for `Start Dev Build`, `local-ci-passed` for `Run Local CI`,
and `intel-validation-passed` for `Run Intel Validation`. Verify the target
and other evidence each section below requires.

## Human QA development loop

When UI, interaction, or native-app work needs human QA, prepare the build and
ready-to-open instance without asking for or waiting on a QA window. Read the
machine interaction policy. If launching or focusing Markover could interrupt
the user and `application_focus=ask`, ask for that permission immediately before
the foreground action. Run
`node scripts/markover-start-dev-build.js --instance dev --await-human`
and wait for it as in [Waiting for shell commands](#waiting-for-shell-commands).
With `--await-human` the launcher is a finite readiness check: it exits once
the app is ready and leaves its watcher running, so wait on the launcher
alone. Require exit 0 and a `[start-dev-build] Summary:` with
`outcome: awaiting-human`, and verify the exact head, addressed instance,
watcher PID, app PID, route, and startup-ready evidence. If
`human_qa=request-window`, ask for a QA window only
when the instance is ready and before beginning back-and-forth human QA review.
If it is `defer`, do not ask or wait; report the remaining human acceptance and leave the
ready instance available. `awaiting-human` means the machine is ready for visual
QA; only the user can accept what it looks like or how it behaves.

Keep the reported watcher alive across feedback rounds. Fix a reported build or
startup failure using the summary and bounded log tail. If the watcher is
still running, let it retry on the next edit. Run one loop per addressed
instance and finish focused deterministic checks separately.

## Full local CI

After focused checks pass, commit the completed slice. From its clean
checkout, run `node scripts/markover-local-ci-bootstrap.js` and wait for it as
in [Waiting for shell commands](#waiting-for-shell-commands). Require exit 0
and a `[run-local-ci] Summary:` with `outcome: passed`, test counts, a passing
smoke result, and the expected repository, head, base, and command version.
`head-changed`, `base-changed`, and `dirty-worktree` can exit 0 and leave
validation pending. For `failed`, `cancelled`, or `timed-out`, diagnose from
the bounded log tail. Run local CI and the hosted PR gate independently.

## Native Intel validation

When a pull request needs native Intel packaging evidence, run
`node scripts/markover-intel-validation-bootstrap.js` from its exact clean
checkout on a physical Intel Mac, and wait for it as in
[Waiting for shell commands](#waiting-for-shell-commands). Require
exit 0 and a `[run-intel-validation] Summary:` with `outcome: passed`,
the expected repository, head, base, and command version, and evidence for
a native `x86_64` host, local-CI counts and smoke, x64 archive checksum,
preflight, and packaged smoke. `target-drifted` and `dirty-worktree` can
exit 0 and leave validation pending. Repair any classified environment, CI,
package, preflight, or smoke failure before retrying.

This is development-host evidence only. It does not satisfy clean-machine
Intel/Sonoma acceptance, Safari quarantine, a visible Gatekeeper override,
rollback, release publication, or public-support claims. Do not substitute
an Apple Silicon run or hosted CI for native Intel evidence.

## Git checkpoints

Commit completed work at natural checkpoints. In particular, when the user
confirms that something is working and moves on to the next feature, preserve
that accepted state in a commit before starting the next feature. Also commit a
completed implementation slice after its tests pass and its requested review
findings have been addressed. Ensure such checkpoints are pushed to github.

## Glossary
GLOSSARY.md contains a list of terms commonly used when working on this project.
Every entry starts with `## term::`, so the index is available with `rg '^## .*::$' GLOSSARY.md` and a term with `rg -n -i '^## .*term.*::$' GLOSSARY.md`.
When working on finalizing or landing a PR, judiciously add new terms that have fallen out while interacting with the user. Don't add terms narrowly focused to the PR, but only those which are likely to be commonly used in the ongoing development of the project. When doing so, mention the terms you have added in your user response.


## Landing

Use the global `babysit` skill with these settings.

- Base `main`. Review trigger, once per head, exactly:
  `@codex review` then `<!-- markover-review-head: <full-head-sha> -->` on the next line.
- Use `watch_pull_request` for wakes. Run the one-shot gate after registering
  the watch, on each wake, and immediately before merging, from the
  clean checkout of the target PR branch and head (if no safe checkout
  matches, report it): `npm run build --silent`, then
  `node build/scripts/markover-wait-for-pr.js --check`.
- Require exit 0 and a `[wait-for-pr] Summary:` naming the expected PR, head,
  and current base. `reason: ready`, which covers that head's CI and review
  evidence, is the merge gate. Triage other reasons with `babysit` and end the
  turn while the watch has pending gates. If the watch is unavailable, report
  the pending gate from the one-shot check.
- Declining a body-only or top-level finding: post `<!-- markover-review-handled: <comment-or-review-key> head: <full-head-sha> -->` with the summary's `reviewArtifactKey`.
- Read the slice boundary (the addressed issue's acceptance criteria and this PR's work-intent claim) before triage; it decides which findings are in intent. An issue can carry several claims for slices running in parallel, so use the claim that matches this PR.
- Before merging, read the addressed issue's conversation: comments from other threads are a separate input from Codex reviews. Triage every adjunct item, revision request and finding that bears on this PR like a Codex finding; any resulting push restarts the gates.
- Merge with squash. After each verified merge: run Markover's `pullRequestStatus` `done` for the merged PR URL (zero matching reviews is success); set the merged slice's claim to `completed` and leave sibling claims alone; refresh the issue conversation and account for every adjunct item; if the issue is complete, do its state-only housekeeping and check the issue and its trackers show completion; then report next steps or archive readiness. A Markover lookup failure is reported without weakening the verified GitHub merge.
- When landing, add new commonly used terms to GLOSSARY.md (see Glossary).


## Stacked pull requests

Propose a [stacked PR plan](https://docs.github.com/en/pull-requests/get-started/about-stacked-prs)
before implementation when two or more reviewable slices must land in order.
Also propose a child PR when authorized follow-on work discovered during an
open PR is out of scope but depends on that unmerged PR. Keep independent work
in ordinary PRs.

For a stack, state the dependency order and base branch for every slice, keep
each PR independently reviewable, and update child bases as lower PRs merge.

## Computer use and Stealing Focus

Whenever possible, work without stealing focus. When you encounter a task that
can't be done without stealing focus, pause and ask the user first, so they can
plan to give you control of the machine for the time you need.
