import type { BatchStats } from '@/lib/statsLoader'

interface Props {
  stats: BatchStats[]
}

export default function StatsOverview({ stats }: Props) {
  if (stats.length === 0) {
    return (
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">No statistics available yet. Start typing!</p>
      </div>
    )
  }

  const totalPresses = stats.reduce((sum, batch) => sum + batch.total_presses, 0)
  const totalBatches = stats.length
  const avgBackspaceRatio =
    stats.reduce((sum, batch) => sum + batch.backspace_ratio, 0) / totalBatches

  const allChars = new Set<string>()
  stats.forEach((batch) =>
    Object.keys(batch.character_counts).forEach((c) => allChars.add(c))
  )

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Total Keypresses"
        value={totalPresses.toLocaleString()}
        icon="⌨️"
        gradient="from-cyan-500 to-blue-600"
      />
      <StatCard
        title="Active Sessions"
        value={totalBatches.toString()}
        icon="📊"
        gradient="from-purple-500 to-pink-600"
      />
      <StatCard
        title="Unique Keys Used"
        value={allChars.size.toString()}
        icon="🔤"
        gradient="from-green-500 to-emerald-600"
      />
      <StatCard
        title="Backspace Rate"
        value={`${(avgBackspaceRatio * 100).toFixed(1)}%`}
        icon="⌫"
        gradient="from-orange-500 to-red-600"
        subtitle={`${(totalPresses * avgBackspaceRatio).toFixed(0)} corrections`}
      />
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
  gradient,
  subtitle,
}: {
  title: string
  value: string
  icon: string
  gradient: string
  subtitle?: string
}) {
  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700 hover:border-gray-600 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${gradient} opacity-20`} />
      </div>
      <h3 className="text-gray-400 text-sm mb-1">{title}</h3>
      <p className="text-3xl font-bold text-white">{value}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  )
}
