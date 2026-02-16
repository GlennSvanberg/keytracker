'use client'

import type { BatchStats } from '@/lib/statsLoader'
import { parseISO, format } from 'date-fns'

interface Props {
  stats: BatchStats[]
}

export default function ActiveHoursHeatmap({ stats }: Props) {
  if (stats.length === 0) return null

  // Group stats by hour of day
  const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    hourFormatted: format(new Date().setHours(hour, 0, 0, 0), 'ha'),
    totalPresses: 0,
    sessions: 0,
  }))

  stats.forEach((batch) => {
    const startTime = parseISO(batch.batch_start)
    const hour = startTime.getHours()
    hourlyData[hour].totalPresses += batch.total_presses
    hourlyData[hour].sessions += 1
  })

  // Find max for color scaling
  const maxPresses = Math.max(...hourlyData.map(d => d.totalPresses))
  const maxSessions = Math.max(...hourlyData.map(d => d.sessions))

  const getHeatmapColor = (value: number, maxValue: number) => {
    if (maxValue === 0) return 'bg-gray-700'
    const intensity = value / maxValue
    if (intensity === 0) return 'bg-gray-700'
    if (intensity < 0.2) return 'bg-blue-900'
    if (intensity < 0.4) return 'bg-blue-700'
    if (intensity < 0.6) return 'bg-blue-500'
    if (intensity < 0.8) return 'bg-blue-400'
    return 'bg-blue-300'
  }

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">🕐 Active Hours Heatmap</h2>
      <p className="text-gray-400 text-sm mb-6">Most active typing hours throughout the day</p>
      
      <div className="grid grid-cols-12 gap-2 mb-4">
        {hourlyData.map((hour, index) => (
          <div
            key={hour.hour}
            className={`${getHeatmapColor(hour.totalPresses, maxPresses)} rounded-lg p-3 text-center transition-all duration-200 hover:scale-105`}
            title={`${hour.hourFormatted}: ${hour.totalPresses.toLocaleString()} keypresses, ${hour.sessions} sessions`}
          >
            <div className="text-xs text-gray-300 font-medium">
              {hour.hourFormatted}
            </div>
            <div className="text-lg font-bold text-white mt-1">
              {hour.totalPresses > 0 ? Math.round(hour.totalPresses / 1000) : 0}k
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm text-gray-400">
        <span>Less</span>
        <div className="flex space-x-1">
          <div className="w-3 h-3 bg-gray-700 rounded"></div>
          <div className="w-3 h-3 bg-blue-900 rounded"></div>
          <div className="w-3 h-3 bg-blue-700 rounded"></div>
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          <div className="w-3 h-3 bg-blue-400 rounded"></div>
          <div className="w-3 h-3 bg-blue-300 rounded"></div>
        </div>
        <span>More</span>
      </div>
    </div>
  )
}