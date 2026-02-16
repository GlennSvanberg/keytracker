'use client'

import type { BatchStats } from '@/lib/statsLoader'
import { differenceInMinutes, parseISO } from 'date-fns'

interface Props {
  stats: BatchStats[]
}

export default function TypingSpeedMetrics({ stats }: Props) {
  if (stats.length === 0) return null

  const metrics = stats.map((batch) => {
    const start = parseISO(batch.batch_start)
    const end = parseISO(batch.batch_end)
    const minutes = differenceInMinutes(end, start) || 1
    const wpm = batch.total_presses / 5 / minutes
    return { ...batch, wpm, minutes }
  })

  const avgWpm = metrics.reduce((sum, m) => sum + m.wpm, 0) / metrics.length
  const maxWpm = Math.max(...metrics.map((m) => m.wpm))
  const minWpm = Math.min(...metrics.map((m) => m.wpm))
  const mostProductive = metrics.reduce((best, cur) =>
    cur.total_presses > best.total_presses ? cur : best
  )

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">⚡ Typing Speed</h2>
      <div className="space-y-4">
        <div>
          <p className="text-gray-400 text-sm mb-1">Average WPM</p>
          <p className="text-3xl font-bold text-purple-400">
            {avgWpm.toFixed(1)} WPM
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-gray-400 text-sm mb-1">Peak Speed</p>
            <p className="text-xl font-semibold text-green-400">
              {maxWpm.toFixed(1)} WPM
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-sm mb-1">Lowest Speed</p>
            <p className="text-xl font-semibold text-orange-400">
              {minWpm.toFixed(1)} WPM
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-gray-700">
          <p className="text-gray-400 text-xs">
            Most productive: {mostProductive.total_presses.toLocaleString()} presses
            in {mostProductive.minutes} min
          </p>
        </div>
      </div>
    </div>
  )
}
