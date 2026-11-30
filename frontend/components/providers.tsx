'use client'

import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig, LazyMotion, domAnimation } from 'motion/react'
import { Toaster } from 'sonner'
import { setNonce } from 'get-nonce'
import { sessionChangeKey } from '../lib/auth'

export function Providers({ children, nonce }: { children: ReactNode; nonce?: string }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: false }, mutations: { retry: false } },
  }))
  // Set the document nonce before Radix scroll-lock style effects.
  useLayoutEffect(() => { if (nonce) setNonce(nonce) }, [nonce])
  useEffect(() => {
    const syncSession = (event: StorageEvent) => {
      if (event.key === sessionChangeKey) {
        queryClient.clear()
        window.location.reload()
      }
    }
    window.addEventListener('storage', syncSession)
    return () => window.removeEventListener('storage', syncSession)
  }, [queryClient])
  return <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user" nonce={nonce}>
        <LazyMotion features={domAnimation} strict>{children}</LazyMotion>
      </MotionConfig>
      <Toaster theme="dark" position="top-center" duration={4000} visibleToasts={1} closeButton
        containerAriaLabel="Notificações do Carbon" offset={64} mobileOffset={64}
        toastOptions={{ className: 'carbon-toast' }} />
  </QueryClientProvider>
}
