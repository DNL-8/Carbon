import { api, read } from './api'
import { z } from './zod'
import type { components } from './api.generated'

export type Attempt = components['schemas']['AttemptInput']
export const ranks = ['F', 'E', 'D', 'C', 'B', 'A', 'S'] as const
const unit = z.enum(['reps', 'seconds'])
const skill = z.object({
  id: z.string(), name: z.string(), rank: z.enum(ranks),
  family: z.enum(['push', 'pull', 'legs', 'core', 'balance']),
  unit, target: z.number().int().min(1).max(300), prerequisites: z.array(z.string()), tip: z.string(),
})
const record = z.object({
  skillId: z.string(), unit, bestValue: z.number().int().min(1).max(300),
  attempts: z.number().int().positive(),
})
const view = z.object({ skills: z.array(skill), records: z.array(record) })
const result = z.object({
  id: z.uuid(), skillId: z.string(), unit, value: z.number().int().min(1).max(300),
  createdAt: z.string(),
})

export async function loadCalisthenics() {
  return read(await api.GET('/api/calistenia'), view)
}

export async function saveAttempt(owner: string, body: Attempt) {
  return read(await api.POST('/api/calistenia/tentativas', {
    body, headers: { 'X-Murim-Owner': owner },
  }), result)
}

const milestones = z.array(z.object({
  skillId: z.string(), xpReward: z.number().int().min(10).max(40),
  eligible: z.boolean(), claimed: z.boolean(),
}))
const claimResult = z.object({ claimed: z.literal(true), earnedXp: z.number().int().min(0).max(40) })

export async function loadMilestones() {
  return read(await api.GET('/api/calistenia/recompensas'), milestones)
}

export async function claimMilestone(owner: string, skillId: string) {
  return read(await api.POST('/api/calistenia/recompensas', {
    body: { skillId }, headers: { 'X-Murim-Owner': owner },
  }), claimResult)
}
