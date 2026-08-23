import { useEffect, useState } from 'react'
import { listHistoryEntries, type HistoryEntry } from '../../lib/historyStorage'
import { AiOverviewResult } from './AiOverview'
import { AdvancedInsightsResult } from './AdvancedInsights'

function formatRelativeTime(isoDate: string): string {
  const diffMinutes = Math.round(
    (Date.now() - new Date(isoDate).getTime()) / 60_000,
  )

  if (diffMinutes < 1) {
    return 'just now'
  }
  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`
  }

  const diffHours = Math.round(diffMinutes / 60)
  if (diffHours < 24) {
    return `${diffHours} hr ago`
  }

  const diffDays = Math.round(diffHours / 24)
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`
}

function entryKey(entry: HistoryEntry): string {
  return `${entry.owner}/${entry.repo}`
}

function History() {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [selectedKey, setSelectedKey] = useState<string | null>(null)

  useEffect(() => {
    listHistoryEntries().then(setEntries)
  }, [])

  function handleRefresh() {
    setSelectedKey(null)
    listHistoryEntries().then(setEntries)
  }

  const selectedEntry =
    entries.find((entry) => entryKey(entry) === selectedKey) ?? null

  return (
    <section>
      <h2>History</h2>
      <button type="button" onClick={handleRefresh}>
        Refresh
      </button>

      {entries.length === 0 ? (
        <p>No repositories analyzed yet.</p>
      ) : (
        <ul>
          {entries.map((entry) => {
            const key = entryKey(entry)
            const isSelected = key === selectedKey

            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  aria-pressed={isSelected}
                >
                  {entry.owner}/{entry.repo} —{' '}
                  {formatRelativeTime(entry.generatedAt)}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {selectedEntry && (
        <div>
          <p>
            Showing cached history for{' '}
            <strong>
              {selectedEntry.owner}/{selectedEntry.repo}
            </strong>{' '}
            (generated {formatRelativeTime(selectedEntry.generatedAt)}) — this
            is cached data, not a live analysis of the current page.
          </p>

          {!selectedEntry.aiOverview && !selectedEntry.advancedAnalysis && (
            <p>No cached AI results were saved for this repository.</p>
          )}

          {selectedEntry.aiOverview && (
            <div>
              <h3>AI Repository Overview</h3>
              <AiOverviewResult
                owner={selectedEntry.owner}
                repo={selectedEntry.repo}
                overview={selectedEntry.aiOverview}
              />
            </div>
          )}

          {selectedEntry.advancedAnalysis && (
            <div>
              <h3>Advanced Intelligence</h3>
              <AdvancedInsightsResult
                owner={selectedEntry.owner}
                repo={selectedEntry.repo}
                analysis={selectedEntry.advancedAnalysis}
              />
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default History
