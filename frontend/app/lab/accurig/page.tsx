import { notFound } from 'next/navigation'
import { AvatarAccurigLab } from '../../../components/avatar-accurig-lab'

export default function AccurigLabPage() {
  if (process.env.NODE_ENV !== 'development') notFound()
  return <main className="mx-auto max-w-3xl space-y-4 p-4"><h1>Carbon — laboratório AccuRIG</h1><AvatarAccurigLab/></main>
}
