import type { RepositoryOverview } from '../../lib/apiClient'

function Overview({ overview }: { overview: RepositoryOverview }) {
  return (
    <details className="section" open>
      <summary>Overview</summary>
      <div className="section-body">
        <p>{overview.readmeSummary ?? 'No README summary available.'}</p>
      </div>
    </details>
  )
}

export default Overview
