import type { RepositoryDetails as RepositoryDetailsData } from '../lib/apiClient'

function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function RepositoryDetails({
  repository,
}: {
  repository: RepositoryDetailsData
}) {
  return (
    <div className="card repo-identity">
      <p className="repo-identity-description">
        {repository.description ?? 'No description provided.'}
      </p>

      <div className="badge-row">
        <span className="badge">{repository.stars.toLocaleString()} stars</span>
        <span className="badge">{repository.forks.toLocaleString()} forks</span>
        {repository.language && (
          <span className="badge badge-accent">{repository.language}</span>
        )}
        {repository.license && (
          <span className="badge">{repository.license}</span>
        )}
      </div>

      <p className="repo-identity-meta">
        Default branch <span className="mono">{repository.defaultBranch}</span>
        <br />
        Updated {formatDate(repository.updatedAt)} · Pushed{' '}
        {formatDate(repository.pushedAt)}
      </p>
    </div>
  )
}

export default RepositoryDetails
