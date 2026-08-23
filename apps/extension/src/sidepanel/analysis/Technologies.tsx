import type { Technology } from '../../lib/apiClient'

function Technologies({ technologies }: { technologies: Technology[] }) {
  return (
    <details className="section">
      <summary>Technologies</summary>
      <div className="section-body">
        {technologies.length === 0 ? (
          <p>No technologies detected.</p>
        ) : (
          <div className="badge-row">
            {technologies.map((technology) => (
              <span
                key={technology.name}
                className="badge"
                title={technology.evidence}
              >
                {technology.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </details>
  )
}

export default Technologies
