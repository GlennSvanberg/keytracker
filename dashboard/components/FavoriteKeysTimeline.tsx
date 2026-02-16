'use client'

import type { BatchStats } from '@/lib/statsLoader'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { parseISO, format } from 'date-fns'

interface Props {
  stats: BatchStats[]
}

const COLORS = ['#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#14b8a6', '#a855f7', '#f97316']

function displayKey(key: string) {
  return key === ' ' ? 'Space' : key
}

export default function FavoriteKeysTimeline({ stats }: Props) {
  if (stats.length === 0) return null

  // Top keys by total count across all batches (so each key gets a full line)
  const totalByKey: Record<string, number> = {}
  stats.forEach((batch) => {
    Object.entries(batch.character_counts).forEach(([key, count]) => {
      totalByKey[key] = (totalByKey[key] ?? 0) + count
    })
  })
  const favoriteKeys = Object.entries(totalByKey)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([key]) => key)

  // One row per batch: same keys in every row, count or 0
  const timelineData = stats.map((batch) => {
    const startTime = parseISO(batch.batch_start)
    const point: Record<string, string | number> = {
      time: format(startTime, 'HH:mm'),
      fullTime: format(startTime, 'MMM d, HH:mm'),
    }
    favoriteKeys.forEach((key) => {
      point[key] = batch.character_counts[key] ?? 0
    })
    return point
  })

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">📊 Favorite Keys Timeline</h2>
      <p className="text-gray-400 text-sm mb-4">Each line is one key — press count over time</p>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={timelineData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#fff',
            }}
            labelFormatter={(label) =>
              `Time: ${timelineData.find((d) => d.time === label)?.fullTime}`
            }
            formatter={(value: number, name: string) => [
              typeof value === 'number' ? value.toLocaleString() : value,
              displayKey(name),
            ]}
          />
          <Legend formatter={(value) => displayKey(value)} />
          {favoriteKeys.map((key, index) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={2}
              dot={{ fill: COLORS[index % COLORS.length], r: 3 }}
              name={key}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}