import test from 'node:test'
import assert from 'node:assert/strict'
import { required, validateRun } from './release-gate.mjs'

const sha = 'a'.repeat(40)
const run = { head_sha: sha, head_branch: 'main', event: 'push', status: 'completed', conclusion: 'success' }
const job = { status: 'completed', conclusion: 'success' }
test('all seven workflow gates', () => {
  assert.equal(Object.keys(required).length, 7)
  assert.equal(Object.values(required).reduce((a,b)=>a+b,0), 20)
  for (const min of Object.values(required)) assert.doesNotThrow(() => validateRun(run, Array(min).fill(job), sha, min))
})
test('reject stale, PR-only, pending, failed and absent runs', () => {
  for (const bad of [null, {...run,head_sha:'b'.repeat(40)}, {...run,head_branch:'feature/test'},
    {...run,event:'pull_request'}, {...run,status:'in_progress'}, {...run,conclusion:'failure'}]) {
    assert.throws(() => validateRun(bad, [job,job], sha, 2))
  }
})
test('reject missing, skipped, cancelled and failed jobs', () => {
  for (const jobs of [[job], [job,{...job,conclusion:'skipped'}], [job,{...job,conclusion:'cancelled'}],
    [job,{...job,conclusion:'failure'}]]) assert.throws(() => validateRun(run,jobs,sha,2))
})
