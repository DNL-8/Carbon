import http from 'k6/http'
import { check, sleep } from 'k6'
import { SharedArray } from 'k6/data'
import { Counter } from 'k6/metrics'
import exec from 'k6/execution'

const origin = 'http://127.0.0.1:38212'
const count = Number(__ENV.LOAD_USERS)
if (![10, 20].includes(count) || !__ENV.LOAD_FIXTURE) throw new Error('CI fixture required')
const users = new SharedArray('synthetic users', () => JSON.parse(open(__ENV.LOAD_FIXTURE)).users)
const item = JSON.parse(open(__ENV.LOAD_FIXTURE)).item
const completed = new Counter('completed_cycles')
export const options = {
  vus: count,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate==0'],
    checks: ['rate==1'],
    http_req_duration: ['p(95)<1000', 'p(99)<2500'],
    completed_cycles: ['count>=' + count],
  },
  discardResponseBodies: false,
  maxRedirects: 0,
}

function json(response) {
  try { return response.json() } catch (_) { return null }
}

export default function () {
  const user = users[exec.vu.idInTest - 1]
  if (!user) throw new Error('Missing synthetic user')
  const params = {
    headers: { Cookie: user.cookie, Origin: origin, 'Content-Type': 'application/json' },
    timeout: '5s',
  }
  const profile = http.get(origin + '/api/heroi?user_id=' + users[count].id, params)
  const hero = json(profile)
  check(profile, {
    'profile 200': r => r.status === 200,
    'profile belongs to current owner': () => hero?.profile?.name === user.name,
  })
  for (const route of ['/api/painel', '/api/progresso', '/api/saude/resumo?period=7']) {
    const response = http.get(origin + route, params)
    check(response, { [route + ' 200']: r => r.status === 200 })
  }
  const body = JSON.stringify({ id: item, action: 'buy' })
  // Two concurrent attempts for the same owner/item; server must debit exactly once.
  const purchases = http.batch([
    ['POST', origin + '/api/arsenal/v3', body, params],
    ['POST', origin + '/api/arsenal/v3', body, params],
  ])
  for (const response of purchases) {
    check(response, { 'purchase idempotent': r => r.status === 200 && json(r)?.id === item })
  }
  const arsenal = http.get(origin + '/api/arsenal/v3', params)
  const gear = json(arsenal)
  check(arsenal, {
    'arsenal persisted': r => r.status === 200 && gear?.items?.some(x => x.id === item && x.owned),
  })
  completed.add(1)
  sleep(1)
}
