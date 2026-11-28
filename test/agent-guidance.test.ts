import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import test from 'node:test'

const {
  DEFAULT_INTERPRETATION_POLICY,
  FIXED_CONTRACT,
  FIXED_CONTRACT_STATEMENTS,
  guidance
} = require('../src/agent-guidance') as MarkoverAgentGuidanceApi

const root = path.resolve(__dirname, '../..')
const read = (relativePath: string): Promise<string> =>
  fs.readFile(path.join(root, relativePath), 'utf8')

test('central guidance distinguishes mixed feedback without prescribing workflow', () => {
  assert.match(FIXED_CONTRACT, /may mix revision requests, questions, discussion, and context/)
  assert.match(FIXED_CONTRACT, /substantively addressing discussion and concerns/)
  assert.match(FIXED_CONTRACT, /explicitly acknowledge every question/)
  assert.match(FIXED_CONTRACT, /source edits as proposals/)
  assert.match(DEFAULT_INTERPRETATION_POLICY, /Use your judgment/)
  assert.match(DEFAULT_INTERPRETATION_POLICY, /Ask for clarification when needed/)
  assert.equal(FIXED_CONTRACT_STATEMENTS.length, 4)
  assert.equal(FIXED_CONTRACT_STATEMENTS.join(' '), FIXED_CONTRACT)
  assert.equal(Object.isFrozen(FIXED_CONTRACT_STATEMENTS), true)
})

test('guidance combines the fixed contract with a replaceable policy', () => {
  assert.deepEqual(guidance('Follow a strict review checklist.'), {
    fixedContract: FIXED_CONTRACT,
    interpretationPolicy: 'Follow a strict review checklist.'
  })
  assert.equal(
    guidance(undefined).interpretationPolicy,
    DEFAULT_INTERPRETATION_POLICY
  )
})

test('generic and dedicated agent guidance preserve the same semantics', async () => {
  const [agents, agentGuide, humanGuide, development, cli] = await Promise.all([
    read('AGENTS.md'),
    read('docs/user/agents/index.html'),
    read('docs/user/guide/index.html'),
    read('docs/developer/development.md'),
    read('scripts/markover.ts')
  ])

  assert.match(agents, /review\.agentGuidance\.fixedContract/)
  assert.match(agents, /substantively address discussion and concerns/)
  assert.match(agents, /explicitly acknowledge every question/)
  assert.match(agents, /source edits as context-dependent proposals/)
  assert.match(agents, /back-and-forth human QA/)
  const [shellGuidance, transition] = agents.split('### Transitional fallback')
  assert.ok(shellGuidance && transition)
  const [fallback, workflows] = transition.split('## Human QA development loop')
  assert.ok(fallback && workflows)
  assert.match(shellGuidance, /`t3_background_wait` with `taskIds`/)
  assert.match(shellGuidance, /Claude Bash task ID or\s+Codex exec session ID/)
  assert.match(shellGuidance, /3600000/)
  assert.match(fallback, /`t3_background_wait` is absent/)
  assert.match(fallback, /`list_project_actions` and `run_project_action_and_resume`/)
  assert.match(fallback, /`resumeEligible: true`/)
  assert.doesNotMatch(workflows, /list_project_actions|run_project_action_and_resume/)
  assert.match(workflows, /node scripts\/markover-local-ci-bootstrap\.js/)
  assert.match(workflows, /repository, head, base, and command version/)
  assert.match(workflows, /node scripts\/markover-start-dev-build\.js --instance dev --await-human/)
  assert.match(
    agents,
    /only the user can accept what it looks\s+like or how it behaves/
  )
  assert.match(agents, /help payload's `pullRequestStatus`\s+contract/)
  assert.match(
    agents,
    /Before `open`, `get`, `get-for-review`, `revise`, or `done`/
  )
  assert.match(agentGuide, /<code>get-for-review<\/code>/)
  assert.match(agents, /run `revise <reviewId>`/)
  assert.match(agentGuide, /does not classify annotations into rigid types or apply changes itself/)
  assert.match(agentGuide, /substantively address discussion and concerns/)
  assert.match(agentGuide, /Use your judgment to respond to the review and make useful revisions\./)
  assert.match(agentGuide, /Removed X—.*it had no place there/)
  assert.match(agentGuide, /Possible stricter policies/)
  assert.match(agentGuide, /id="revise"/)
  assert.match(agentGuide, /id="done"/)
  assert.match(agents, /Use the global `babysit` skill with these settings/)
  assert.match(agents, /markover-review-head/)
  assert.match(agents, /markover-review-handled/)
  assert.match(agents, /`watch_pull_request`/)
  assert.match(agents, /node build\/scripts\/markover-wait-for-pr\.js --check/)
  assert.match(agents, /clean checkout of\s+the target PR branch and head/)
  assert.match(agents, /naming the expected PR, head,\s+and current base/)
  assert.match(agents, /`reason: ready`/)
  assert.match(agents, /`reviewArtifactKey`/)
  assert.doesNotMatch(agents, /sleep 100/)
  assert.match(agents, /run Markover's `pullRequestStatus` `done` for the merged PR URL/)
  assert.match(cli, /gh pr view <pull-request-url-or-number> --json state,isDraft,url/)
  assert.doesNotMatch(humanGuide, /markover get|markover edit|Default policy|Possible stricter policies/)
  assert.match(development, /Agent-facing instructions must preserve the contract/)
  assert.match(development, /substantive engagement with discussion and concerns/)
  assert.match(development, /npm run dev -- --instance dev/)
  assert.match(development, /node scripts\/markover-start-dev-build\.js --instance dev --await-human/)
  assert.match(development, /node scripts\/markover-local-ci-bootstrap\.js/)
  assert.match(development, /awaiting-human/)
  assert.match(development, /existing Electron process/)
  assert.match(development, /size, position, visibility, and focus remain unchanged/)
  assert.match(development, /restart\s+required/)
})
