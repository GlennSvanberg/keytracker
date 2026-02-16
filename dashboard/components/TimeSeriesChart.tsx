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
} from 'recharts'
import { format, parseISO } from 'date-fns'

interface Props {
  stats: BatchStats[]
}

export default function TimeSeriesChart({ stats }: Props) {
  if (stats.length === 0) return null

  const data = stats.map((batch) => {
    const startTime = parseISO(batch.batch_start)
    return {
      time: format(startTime, 'HH:mm'),
      fullTime: format(startTime, 'MMM d, HH:mm'),
      presses: batch.total_presses,
      unique: batch.unique_characters,
      backspaceRate: (batch.backspace_ratio * 100).toFixed(1),
    }
  })

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">📈 Activity Over Time</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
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
              `Time: ${data.find((d) => d.time === label)?.fullTime}`
            }
            formatter={(value: number) => [value.toLocaleString(), 'Keypresses']}
          />
          <Line
            type="monotone"
            dataKey="presses"
            stroke="#06b6d4"
            strokeWidth={2}
            dot={{ fill: '#06b6d4', r: 4 }}
            name="Keypresses"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
