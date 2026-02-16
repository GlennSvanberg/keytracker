'use client'

import { useEffect, useState } from 'react'
import StatsOverview from '@/components/StatsOverview'
import KeyFrequencyChart from '@/components/KeyFrequencyChart'
import TimeSeriesChart from '@/components/TimeSeriesChart'
import UnusedKeys from '@/components/UnusedKeys'
import ActiveTimeTracker from '@/components/ActiveTimeTracker'
import TypingSpeedMetrics from '@/components/TypingSpeedMetrics'
import ActiveHoursHeatmap from '@/components/ActiveHoursHeatmap'
import FavoriteKeysTimeline from '@/components/FavoriteKeysTimeline'
import KeyboardHeatmap from '@/components/KeyboardHeatmap'
import { loadStatistics, type BatchStats } from '@/lib/statsLoader'

export type { BatchStats }

export default function Dashboard() {
  const [stats, setStats] = useState<BatchStats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadStats()
    const interval = setInterval(loadStats, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      const data = await loadStatistics()
      setStats(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load statistics')
      console.error('Error loading stats:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading && stats.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-500 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">Loading your typing statistics...</p>
        </div>
      </div>
    )
  }

  if (error && stats.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center bg-gray-800 p-8 rounded-lg border border-red-500/20">
          <p className="text-red-400 text-lg mb-2">Error loading statistics</p>
          <p className="text-gray-400 text-sm mb-4">{error}</p>
          <p className="text-gray-500 text-xs mb-4">
            Make sure key_tracker.py is running and has saved some batches.
          </p>
          <button
            onClick={loadStats}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-white transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-2">
            ⌨️ TypeTracker Dashboard
          </h1>
          <p className="text-gray-400">Your typing statistics at a glance</p>
          <button
            onClick={loadStats}
            className="mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
          >
            🔄 Refresh
          </button>
        </div>

        <StatsOverview stats={stats} />

        {/* Main visualization grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <TimeSeriesChart stats={stats} />
          <ActiveHoursHeatmap stats={stats} />
          <FavoriteKeysTimeline stats={stats} />
          <KeyFrequencyChart stats={stats} />
        </div>

        {/* Keyboard heatmap */}
        <div className="mt-6">
          <KeyboardHeatmap stats={stats} />
        </div>

        {/* Metrics and other components */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <ActiveTimeTracker stats={stats} />
          <TypingSpeedMetrics stats={stats} />
        </div>

        {/* Unused keys */}
        <div className="mt-6">
          <UnusedKeys stats={stats} />
        </div>
      </div>
    </div>
  )
}
