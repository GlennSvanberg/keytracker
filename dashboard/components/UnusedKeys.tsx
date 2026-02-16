'use client'

import type { BatchStats } from '@/lib/statsLoader'

interface Props {
  stats: BatchStats[]
}

export default function UnusedKeys({ stats }: Props) {
  if (stats.length === 0) return null

  const allKeys = [
    'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p',
    'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l',
    'z', 'x', 'c', 'v', 'b', 'n', 'm',
    '0', '1', '2', '3', '4', '5', '6', '7', '8', '9',
  ]

  const usedKeys = new Set<string>()
  stats.forEach((batch) =>
    Object.keys(batch.character_counts).forEach((char) => {
      const lower = char.toLowerCase()
      if (allKeys.includes(lower)) usedKeys.add(lower)
    })
  )

  const unusedKeys = allKeys.filter((key) => !usedKeys.has(key))

  if (unusedKeys.length === 0) {
    return (
      <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
        <h2 className="text-xl font-bold mb-4 text-white">🎯 Unused Keys</h2>
        <p className="text-green-400 text-lg">
          🎉 Amazing! You&apos;ve used every key on the keyboard!
        </p>
      </div>
    )
  }

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">🎯 Unused Keys</h2>
      <p className="text-gray-400 text-sm mb-4">
        Keys you haven&apos;t pressed yet ({unusedKeys.length} of {allKeys.length})
      </p>
      <div className="flex flex-wrap gap-2">
        {unusedKeys.map((key) => (
          <div
            key={key}
            className="px-3 py-2 bg-gray-700/50 rounded border border-gray-600 text-gray-300 font-mono text-sm"
          >
            {key.toUpperCase()}
          </div>
        ))}
      </div>
    </div>
  )
}
