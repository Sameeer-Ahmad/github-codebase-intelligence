import type { LearningPathStep } from '../../lib/apiClient'

function LearningPath({ learningPath }: { learningPath: LearningPathStep[] }) {
  return (
    <details className="section">
      <summary>Learning Path</summary>
      <div className="section-body">
        {learningPath.length === 0 ? (
          <p>Not enough recognizable structure to suggest a learning path.</p>
        ) : (
          <ol className="learning-path-list">
            {learningPath.map((step) => (
              <li key={step.step}>
                <span className="learning-path-number" aria-hidden="true">
                  {step.step}
                </span>
                <span>
                  <strong>{step.title}</strong>
                  {step.path && (
                    <>
                      {' — '}
                      <span className="mono">{step.path}</span>
                    </>
                  )}
                  <br />
                  <span className="section-meta">{step.reason}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </details>
  )
}

export default LearningPath
