'use client'

import type { BatchStats } from '@/lib/statsLoader'
import { format, parseISO, differenceInMinutes } from 'date-fns'

interface Props {
  stats: BatchStats[]
}

export default function ActiveTimeTracker({ stats }: Props) {
  if (stats.length === 0) return null

  const totalMinutes = stats.reduce((sum, batch) => {
    const start = parseISO(batch.batch_start)
    const end = parseISO(batch.batch_end)
    return sum + differenceInMinutes(end, start)
  }, 0)

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const avgSessionMinutes = totalMinutes / stats.length

  const longestSession = stats.reduce((longest, batch) => {
    const start = parseISO(batch.batch_start)
    const end = parseISO(batch.batch_end)
    const duration = differenceInMinutes(end, start)
    const longestDuration = differenceInMinutes(
      parseISO(longest.batch_end),
      parseISO(longest.batch_start)
    )
    return duration > longestDuration ? batch : longest
  }, stats[0])

  const longestDuration = differenceInMinutes(
    parseISO(longestSession.batch_end),
    parseISO(longestSession.batch_start)
  )

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">⏱️ Active Time</h2>
      <div className="space-y-4">
        <div>
          <p className="text-gray-400 text-sm mb-1">Total Active Time</p>
          <p className="text-3xl font-bold text-cyan-400">
            {hours}h {minutes}m
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-gray-400 text-sm mb-1">Avg Session</p>
            <p className="text-xl font-semibold text-white">
              {avgSessionMinutes.toFixed(1)} min
            </p>
          </div>
          <div>
            <p className="text-gray-400 text-sm mb-1">Longest Session</p>
            <p className="text-xl font-semibold text-white">{longestDuration} min</p>
          </div>
        </div>
        <div className="pt-4 border-t border-gray-700">
          <p className="text-gray-400 text-xs">
            Longest: {format(parseISO(longestSession.batch_start), 'MMM d, HH:mm')}
          </p>
        </div>
      </div>
    </div>
  )
}
