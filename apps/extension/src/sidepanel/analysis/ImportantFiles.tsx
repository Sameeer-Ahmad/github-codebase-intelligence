import type { ImportantDirectory, ImportantFile } from '../../lib/apiClient'

function ImportantFiles({
  importantFiles,
  importantDirectories,
}: {
  importantFiles: ImportantFile[]
  importantDirectories: ImportantDirectory[]
}) {
  const hasNothing =
    importantFiles.length === 0 && importantDirectories.length === 0

  return (
    <details className="section">
      <summary>Important Files</summary>
      <div className="section-body">
        {hasNothing && (
          <p>No important files or directories were recognized.</p>
        )}

        {!hasNothing && (
          <ul>
            {importantFiles.map((file) => (
              <li key={file.path}>
                <span className="mono">{file.path}</span>{' '}
                <span className="badge">{file.priority}</span>
                <br />
                <span className="section-meta">{file.reason}</span>
              </li>
            ))}
            {importantDirectories.map((directory) => (
              <li key={directory.path}>
                <span className="mono">{directory.path}/</span>{' '}
                <span className="badge">{directory.priority}</span>
                <br />
                <span className="section-meta">{directory.reason}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  )
}

export default ImportantFiles
