export interface BatchStats {
  batch_start: string
  batch_end: string
  total_presses: number
  unique_characters: number
  character_counts: Record<string, number>
  backspace_ratio: number
}

export async function loadStatistics(searchPath?: string): Promise<BatchStats[]> {
  if (typeof window !== 'undefined') {
    try {
      const { invoke } = await import('@tauri-apps/api/tauri')
      const batches = await invoke<BatchStats[]>('get_stats', {
        search_path: searchPath ?? null,
      })
      return batches ?? []
    } catch {
      // Not in Tauri or invoke failed - use API
    }
  }

  const res = await fetch('/api/stats')
  if (!res.ok) throw new Error('Failed to fetch stats')
  return res.json()
}
