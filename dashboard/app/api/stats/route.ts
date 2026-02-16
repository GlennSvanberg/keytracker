import { NextResponse } from 'next/server'
import { readFileSync, readdirSync, existsSync } from 'fs'
import { join } from 'path'

const STATS_FOLDER = 'stats'

export async function GET() {
  try {
    // Look for stats folder under project root (parent of dashboard)
    const searchDirs = [
      join(process.cwd(), STATS_FOLDER),
      join(process.cwd(), '..', STATS_FOLDER),
    ]
    const allBatches: { batch_start?: string; [key: string]: unknown }[] = []

    for (const dir of searchDirs) {
      if (!existsSync(dir)) continue
      const files = readdirSync(dir)
        .filter((f) => f.startsWith('key_stats_') && f.endsWith('.json'))
        .sort()

      for (const file of files) {
        const content = readFileSync(join(dir, file), 'utf-8')
        const batches = content
          .split('\n')
          .filter((line) => line.trim())
          .map((line) => JSON.parse(line) as { batch_start?: string; [key: string]: unknown })
        allBatches.push(...batches)
      }
      if (files.length > 0) break
    }

    allBatches.sort((a, b) => {
      const t1 = a.batch_start ?? ''
      const t2 = b.batch_start ?? ''
      return t1.localeCompare(t2)
    })

    return NextResponse.json(allBatches)
  } catch (error) {
    console.error('Error reading stats:', error)
    return NextResponse.json(
      { error: 'Failed to read statistics' },
      { status: 500 }
    )
  }
}
