import { useEffect, useState } from 'react'
import { listHistoryEntries, type HistoryEntry } from '../../lib/historyStorage'
import { AiOverviewResult } from './AiOverview'
import { AdvancedInsightsResult } from './AdvancedInsights'

function HistoryRowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
    </svg>
  )
}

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
    <section className="card insight-panel">
      <div className="history-header">
        <h2 className="insight-panel-title">History</h2>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleRefresh}
        >
          Refresh
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="section-meta">No repositories analyzed yet.</p>
      ) : (
        <ul className="history-list">
          {entries.map((entry) => {
            const key = entryKey(entry)
            const isSelected = key === selectedKey

            return (
              <li key={key}>
                <button
                  type="button"
                  className={`history-row${isSelected ? ' is-selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedKey(key)}
                >
                  <span className="history-row-icon" aria-hidden="true">
                    <HistoryRowIcon />
                  </span>
                  <span className="history-row-main">
                    <span className="mono history-row-name">
                      {entry.owner}/{entry.repo}
                    </span>
                    <span className="history-row-time">
                      {formatRelativeTime(entry.generatedAt)}
                    </span>
                  </span>
                  <span className="badge badge-accent">Cached</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {selectedEntry && (
        <div className="history-detail">
          <p className="section-meta">
            Showing cached history for{' '}
            <strong className="mono">
              {selectedEntry.owner}/{selectedEntry.repo}
            </strong>{' '}
            (generated {formatRelativeTime(selectedEntry.generatedAt)}) — this
            is cached data, not a live analysis of the current page.
          </p>

          {!selectedEntry.aiOverview && !selectedEntry.advancedAnalysis && (
            <p>No cached AI results were saved for this repository.</p>
          )}

          {selectedEntry.aiOverview && (
            <div className="card history-result">
              <h3 className="history-result-title">AI Repository Overview</h3>
              <AiOverviewResult
                owner={selectedEntry.owner}
                repo={selectedEntry.repo}
                overview={selectedEntry.aiOverview}
              />
            </div>
          )}

          {selectedEntry.advancedAnalysis && (
            <div className="card history-result">
              <h3 className="history-result-title">Advanced Intelligence</h3>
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
