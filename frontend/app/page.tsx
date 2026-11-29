import { headers } from 'next/headers'
import { Alert } from '../components/ui/alert'
import { Login } from '../components/login'
import { Murim } from '../components/murim'
import { getAccount } from '../lib/upstream'

export default async function Home() {
  const cookie = (await headers()).get('cookie')
  if (!cookie) return <Login />
  try {
    const owner = await getAccount(cookie)
    return owner ? <Murim key={owner} owner={owner} /> : <Login />
  } catch {
    return <main className="page-error"><Alert severity="error">Não foi possível verificar sua sessão. Atualize a página para tentar novamente.</Alert></main>
  }
}
