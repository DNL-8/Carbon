'use client'

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDay, formatMetric } from '@/lib/health-api'
import { tokens } from '@/lib/theme-tokens'

const tick = { fill: tokens.muted, fontSize: 11 }
const margin = { top: 12, right: 12, bottom: 4, left: 0 }
const tooltipStyle = { backgroundColor: tokens.surface, borderColor: tokens.border, color: tokens.text, borderRadius: 6 }

export function ActivityChart({ points, label, unit }: {
  points: { dateKey: string; value: number | null }[]
  label: string
  unit: string
}) {
  return <ResponsiveContainer width="100%" height={240} minWidth={0}>
    <BarChart data={points} margin={margin} accessibilityLayer>
      <CartesianGrid vertical={false} stroke={tokens.border} />
      <XAxis dataKey="dateKey" tickFormatter={formatDay} tick={tick} minTickGap={24} />
      <YAxis tick={tick} width={48} domain={[0, 'auto']} />
      <Tooltip contentStyle={tooltipStyle} labelFormatter={value => formatDay(String(value))}
        formatter={value => [formatMetric(typeof value === 'number' ? value : null, unit), label]} />
      <Bar dataKey="value" name={label} fill={tokens.orange} isAnimationActive={false} />
    </BarChart>
  </ResponsiveContainer>
}

export function WeightChart({ points, domain }: {
  points: { dateKey: string; kg: number }[]
  domain: [number, number]
}) {
  const data = points.map(point => ({ ...point, timestamp: Date.parse(point.dateKey + 'T12:00:00Z') }))
  const first = data[0]?.timestamp ?? 0
  const last = data.at(-1)?.timestamp ?? first
  const timeDomain: [number, number] = first === last ? [first - 43_200_000, last + 43_200_000] : [first, last]
  const dateLabel = (value: number) => formatDay(new Date(value).toISOString().slice(0, 10))
  return <ResponsiveContainer width="100%" height={200} minWidth={0}>
    <LineChart data={data} margin={margin} accessibilityLayer>
      <CartesianGrid vertical={false} stroke={tokens.border} />
      <XAxis dataKey="timestamp" type="number" scale="time" domain={timeDomain} tickFormatter={dateLabel} tick={tick} minTickGap={24} />
      <YAxis domain={domain} tick={tick} width={48} allowDataOverflow />
      <Tooltip contentStyle={tooltipStyle} labelFormatter={value => dateLabel(Number(value))}
        formatter={value => [formatMetric(typeof value === 'number' ? value : null, 'kg'), 'Peso']} />
      <Line dataKey="kg" name="Peso (kg)" type="linear" stroke={tokens.orange} strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
    </LineChart>
  </ResponsiveContainer>
}
