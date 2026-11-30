import { z } from 'zod'

// Disable runtime Function/eval for compatibility with strict CSP.
z.config({ jitless: true })

export { z }
