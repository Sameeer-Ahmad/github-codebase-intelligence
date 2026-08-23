import type { RepositoryHealth } from '../../lib/apiClient'

function Health({ health }: { health: RepositoryHealth }) {
  const percentage =
    health.maxScore > 0 ? (health.score / health.maxScore) * 100 : 0

  return (
    <details className="section" open>
      <summary>Repository Health</summary>
      <div className="section-body">
        <div className="health-score">
          <span className="health-score-value">
            {health.score}
            <span className="health-score-max"> / {health.maxScore}</span>
          </span>
          <div
            className="health-bar"
            role="img"
            aria-label={`Health score ${health.score} out of ${health.maxScore}`}
          >
            <div
              className="health-bar-fill"
              style={{ width: `${percentage}%` }}
            />
          </div>
        </div>

        <ul className="health-factors">
          {health.factors.map((factor) => (
            <li
              key={factor.name}
              className={factor.passed ? 'is-pass' : 'is-fail'}
            >
              <span className="health-factor-mark" aria-hidden="true">
                {factor.passed ? '✓' : '✕'}
              </span>
              <span>
                <strong>{factor.name}</strong> — {factor.description}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}

export default Health
