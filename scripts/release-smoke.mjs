// Public read-only probes. No account, cookie, write request or secret.
const sha = process.argv[2]
if (!/^[a-f0-9]{40}$/.test(sha ?? '')) throw new Error('Expected exact backend revision')
const api = 'https://carbon-api-indol.vercel.app'
const web = 'https://carbon-web-nine.vercel.app'
async function request(url) {
  const response = await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(20000)})
  if (!response.ok) throw new Error(url + ': HTTP ' + response.status)
  return response
}
for (const origin of [api,web]) {
  const health = await (await request(origin + '/api/health')).json()
  if (health.status !== 'ok' || health.revision !== sha) throw new Error(origin + ': backend revision mismatch')
  const ready = await (await request(origin + '/api/ready')).json()
  if (ready.ready !== true) throw new Error(origin + ': not ready')
}
const home = await request(web + '/')
if (!home.headers.get('content-type')?.includes('text/html')) throw new Error('Expected HTML')
await home.body?.cancel()
console.log('Public API, proxy, readiness and HTML probes passed. Verify web deployment SHA separately in Vercel.')
