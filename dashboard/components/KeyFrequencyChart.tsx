'use client'

import type { BatchStats } from '@/lib/statsLoader'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

interface Props {
  stats: BatchStats[]
}

export default function KeyFrequencyChart({ stats }: Props) {
  if (stats.length === 0) return null

  const charCounts: Record<string, number> = {}
  stats.forEach((batch) => {
    Object.entries(batch.character_counts).forEach(([char, count]) => {
      charCounts[char] = (charCounts[char] || 0) + count
    })
  })

  const total = Object.values(charCounts).reduce((a, b) => a + b, 0)
  const topChars = Object.entries(charCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 15)
    .map(([char, count]) => ({
      char:
        char === 'space'
          ? 'Space'
          : char === 'backspace'
            ? '⌫'
            : char.toUpperCase(),
      count,
      percentage: total > 0 ? (count / total) * 100 : 0,
    }))

  const colors = [
    '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444',
    '#3b82f6', '#ec4899', '#14b8a6', '#f97316', '#6366f1',
  ]

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">🏆 Favorite Keypresses</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={topChars}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="char" stroke="#9ca3af" fontSize={12} />
          <YAxis stroke="#9ca3af" fontSize={12} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#fff',
            }}
            formatter={(value: number) => [
              `${value.toLocaleString()} presses`,
              'Count',
            ]}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {topChars.map((_, index) => (
              <Cell key={index} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
