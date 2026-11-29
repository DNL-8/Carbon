// Read-only release gate. No deployment credentials, migrations or production writes.
import { pathToFileURL } from 'node:url'

export const required = Object.freeze({
  'backend-ci.yml': 2,
  'frontend-ci.yml': 2,
  'android-ci.yml': 2,
  'arsenal-v3-ci.yml': 3,
  'avatar-v3-ci.yml': 4,
  'security-ci.yml': 4,
  'load-ci.yml': 3,
})

export function validateRun(run, jobs, sha, minimum) {
  if (!run || run.head_sha !== sha || run.head_branch !== 'main' ||
      run.event !== 'push' || run.status !== 'completed' || run.conclusion !== 'success') {
    throw new Error('Latest main push run is missing or not successful')
  }
  if (jobs.length < minimum || jobs.some(j => j.status !== 'completed' || j.conclusion !== 'success')) {
    throw new Error('Required jobs missing, skipped or unsuccessful')
  }
}

async function verify(sha) {
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error('Expected exact commit SHA')
  if (process.env.GITHUB_REF !== 'refs/heads/main' || process.env.GITHUB_SHA !== sha) {
    throw new Error('Dispatch on main at the exact release revision')
  }
  const repo = 'DNL-8/Carbon'
  if (process.env.GITHUB_REPOSITORY?.toLowerCase() !== repo.toLowerCase() || !process.env.GH_TOKEN) {
    throw new Error('Run only in the Carbon repository')
  }
  async function api(path) {
    const response = await fetch('https://api.github.com/repos/' + repo + path, {
      headers: { Authorization: 'Bearer ' + process.env.GH_TOKEN, Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'carbon-release-gate' },
      redirect: 'error', signal: AbortSignal.timeout(20000),
    })
    if (!response.ok) throw new Error('GitHub API HTTP ' + response.status)
    return response.json()
  }
  const head = await api('/git/ref/heads/main')
  if (head.object?.sha !== sha) throw new Error('main advanced; restart verification')
  for (const [workflow, minimum] of Object.entries(required)) {
    const data = await api('/actions/workflows/' + workflow + '/runs?branch=main&event=push&head_sha=' + sha + '&per_page=100')
    const run = data.workflow_runs?.sort((a,b) => b.run_number-a.run_number)[0]
    if (!run) throw new Error(workflow + ': main push run absent')
    const result = await api('/actions/runs/' + run.id + '/jobs?filter=latest&per_page=100')
    if (result.total_count !== result.jobs?.length) throw new Error('Unexpected job pagination')
    validateRun(run, result.jobs, sha, minimum)
    console.log(workflow + ': approved — run ' + run.id)
  }
  if ((await api('/git/ref/heads/main')).object?.sha !== sha) throw new Error('main advanced during verification')
  console.log('CI preflight passed; this is not authorization or proof of production readiness.')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await verify(process.argv[2])
}
