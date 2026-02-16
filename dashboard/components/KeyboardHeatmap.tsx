'use client'

import type { BatchStats } from '@/lib/statsLoader'

interface Props {
  stats: BatchStats[]
}

export default function KeyboardHeatmap({ stats }: Props) {
  if (stats.length === 0) return null

  // Aggregate character counts across all stats (tracker uses lowercase: 'space', 'backspace', etc.)
  const totalCharacterCounts: Record<string, number> = {}
  stats.forEach(batch => {
    Object.entries(batch.character_counts).forEach(([char, count]) => {
      totalCharacterCounts[char] = (totalCharacterCounts[char] || 0) + count
    })
  })

  // Map keyboard key identifiers to tracker keys (tracker uses 'space', 'backspace', lowercase letters)
  const keyToDataKey: Record<string, string> = {
    ' ': 'space',
    'Space': 'space',
    'Backspace': 'backspace',
  }

  function keyCount(key: string): number {
    const dataKey = keyToDataKey[key] ?? key
    return totalCharacterCounts[dataKey] ?? totalCharacterCounts[key] ?? 0
  }

  // Max count for heat scale (use all keys we might display so hottest key is always hottest)
  const allCounts = [
    ...Object.values(totalCharacterCounts),
    ...[' ', 'Backspace', 'Tab', 'Enter'].map(k => keyCount(k)),
  ]
  const maxCount = Math.max(1, ...allCounts)

  const getHeatmapColor = (count: number) => {
    if (count === 0) return 'bg-gray-800 border-gray-600'
    const intensity = count / maxCount
    if (intensity < 0.2) return 'bg-blue-900 border-blue-700'
    if (intensity < 0.4) return 'bg-blue-700 border-blue-500'
    if (intensity < 0.6) return 'bg-blue-500 border-blue-400'
    if (intensity < 0.8) return 'bg-blue-400 border-blue-300'
    return 'bg-blue-300 border-blue-200 text-gray-900'
  }

  const KeyButton = ({ char, displayChar, count }: { char: string; displayChar?: string; count?: number }) => {
    const actualCount = count !== undefined ? count : keyCount(char)
    return (
      <button
        className={`${getHeatmapColor(actualCount)} border-2 rounded-lg px-3 py-2 text-sm font-mono font-bold transition-all duration-200 hover:scale-110 hover:shadow-lg group relative`}
        title={`${displayChar || char}: ${actualCount.toLocaleString()} presses`}
      >
        {displayChar || char}
        {actualCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-gray-900 text-xs px-1.5 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
            {actualCount > 999 ? `${Math.round(actualCount / 1000)}k` : actualCount}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
      <h2 className="text-xl font-bold mb-4 text-white">⌨️ Keyboard Heatmap</h2>
      <p className="text-gray-400 text-sm mb-6">Most used keys are highlighted in brighter blue</p>
      
      <div className="space-y-2">
        {/* Number row */}
        <div className="flex justify-center gap-2">
          {['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='].map(char => (
            <KeyButton key={char} char={char} count={keyCount(char)} />
          ))}
          <KeyButton char="Backspace" displayChar="←" count={keyCount('Backspace')} />
        </div>

        {/* QWERTY row */}
        <div className="flex justify-center gap-2">
          <KeyButton char="Tab" displayChar="Tab" count={keyCount('Tab')} />
          {['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'].map(char => (
            <KeyButton key={char} char={char} count={keyCount(char)} />
          ))}
          <KeyButton char="\\" displayChar="\\" count={keyCount('\\')} />
        </div>

        {/* ASDFGH row */}
        <div className="flex justify-center gap-2">
          <KeyButton char="CapsLock" displayChar="Caps" count={keyCount('CapsLock')} />
          {['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"].map(char => (
            <KeyButton key={char} char={char} count={keyCount(char)} />
          ))}
          <KeyButton char="Enter" displayChar="Enter" count={keyCount('Enter')} />
        </div>

        {/* ZXCVBN row */}
        <div className="flex justify-center gap-2">
          <KeyButton char="Shift" displayChar="Shift" count={keyCount('Shift')} />
          {['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'].map(char => (
            <KeyButton key={char} char={char} count={keyCount(char)} />
          ))}
          <KeyButton char="Shift" displayChar="Shift" count={keyCount('Shift')} />
        </div>

        {/* Bottom row */}
        <div className="flex justify-center gap-2">
          <KeyButton char="Control" displayChar="Ctrl" count={keyCount('Control')} />
          <KeyButton char="Meta" displayChar="Win" count={keyCount('Meta')} />
          <KeyButton char="Alt" displayChar="Alt" count={keyCount('Alt')} />
          <KeyButton char=" " displayChar="Space" count={keyCount(' ')} />
          <KeyButton char="Alt" displayChar="Alt" count={keyCount('Alt')} />
          <KeyButton char="Meta" displayChar="Win" count={keyCount('Meta')} />
          <KeyButton char="Control" displayChar="Ctrl" count={keyCount('Control')} />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-gray-400">
        <span>Less used</span>
        <div className="flex space-x-1">
          <div className="w-3 h-3 bg-gray-800 rounded border border-gray-600"></div>
          <div className="w-3 h-3 bg-blue-900 rounded"></div>
          <div className="w-3 h-3 bg-blue-700 rounded"></div>
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          <div className="w-3 h-3 bg-blue-400 rounded"></div>
          <div className="w-3 h-3 bg-blue-300 rounded"></div>
        </div>
        <span>Most used</span>
      </div>
    </div>
  )
}