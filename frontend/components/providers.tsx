'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter'
import { createTheme, CssBaseline, GlobalStyles, ThemeProvider } from '@mui/material'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MotionConfig, LazyMotion, domAnimation } from 'motion/react'
import { Toaster } from 'sonner'
import { sessionChangeKey } from '../lib/auth'
import { tokens } from '../lib/theme-tokens'

// Semantic CSS tokens for the incremental UI migration. Keep the existing
// legacy variables (notably --muted and --border) unchanged while MUI remains.
const semanticTokens = {
  '--ui-background': tokens.base,
  '--ui-foreground': tokens.text,
  '--ui-card': tokens.surface,
  '--ui-card-foreground': tokens.text,
  '--ui-popover': tokens.surface,
  '--ui-popover-foreground': tokens.text,
  '--ui-primary': tokens.orange,
  '--ui-primary-foreground': tokens.base,
  '--ui-secondary': tokens.inset,
  '--ui-secondary-foreground': tokens.text,
  '--ui-muted': tokens.inset,
  '--ui-muted-foreground': tokens.muted,
  '--ui-accent': tokens.surface,
  '--ui-accent-foreground': tokens.text,
  '--ui-border': tokens.border,
  '--ui-ring': tokens.focus,
  '--ui-success': tokens.green,
  '--ui-radius': '6px',
} as const

const theme = createTheme({
  palette: {
    mode: 'dark', primary: { main: tokens.orange, contrastText: tokens.base },
    success: { main: tokens.green }, background: { default: tokens.base, paper: tokens.surface },
    text: { primary: tokens.text, secondary: tokens.muted }, divider: tokens.border,
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans Variable", system-ui, sans-serif',
    button: { textTransform: 'none', fontWeight: 700 },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true, disableRipple: true }, styleOverrides: { root: { minHeight: 44 } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
})

export function Providers({ children, nonce }: { children: ReactNode; nonce?: string }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: false }, mutations: { retry: false } },
  }))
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
  return <AppRouterCacheProvider options={{enableCssLayer: true, nonce}}><ThemeProvider theme={theme}><CssBaseline /><GlobalStyles styles={{ ':root': { ...Object.fromEntries(Object.entries(tokens).map(([key, value]) => ['--' + key, value])), ...semanticTokens } }} />
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user" nonce={nonce}>
        <LazyMotion features={domAnimation} strict>{children}</LazyMotion>
      </MotionConfig>
      <Toaster theme="dark" position="top-center" duration={4000} visibleToasts={1} closeButton closeButtonAriaLabel="Dispensar notificação"
        containerAriaLabel="Notificações do Carbon" offset={64} mobileOffset={64}
        toastOptions={{ className: 'carbon-toast' }} />
    </QueryClientProvider>
  </ThemeProvider></AppRouterCacheProvider>
}
