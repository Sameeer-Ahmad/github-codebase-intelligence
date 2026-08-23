import type { RepositoryStructure } from '../../lib/apiClient'

function Structure({ structure }: { structure: RepositoryStructure }) {
  return (
    <details className="section">
      <summary>Structure</summary>
      <div className="section-body">
        <p className="section-meta">
          {structure.totalFileCount} files total
          {structure.truncated ? ' (truncated by GitHub)' : ''}
        </p>

        <div>
          <h4>Top-level directories</h4>
          {structure.topLevelDirectories.length === 0 ? (
            <p>None found.</p>
          ) : (
            <ul>
              {structure.topLevelDirectories.map((directory) => (
                <li key={directory} className="mono">
                  {directory}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h4>Top-level files</h4>
          {structure.topLevelFiles.length === 0 ? (
            <p>None found.</p>
          ) : (
            <ul>
              {structure.topLevelFiles.map((file) => (
                <li key={file} className="mono">
                  {file}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </details>
  )
}

export default Structure
