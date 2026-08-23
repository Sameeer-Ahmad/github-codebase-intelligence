import { useState } from 'react'
import {
  fetchRepositoryAiOverview,
  type AiOverview as AiOverviewData,
} from '../../lib/apiClient'
import { saveHistoryResult } from '../../lib/historyStorage'
import { formatAiOverviewAsMarkdown } from '../../lib/formatAsMarkdown'
import { downloadMarkdownFile } from '../../lib/downloadMarkdown'
import { splitArchitectureLayer } from '../../lib/formatArchitectureLayer'
import DownloadIcon from '../../components/DownloadIcon'

type AiOverviewState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; overview: AiOverviewData }
  | { status: 'error'; message: string }

function AiOverview({ owner, repo }: { owner: string; repo: string }) {
  const [state, setState] = useState<AiOverviewState>({ status: 'idle' })

  async function handleGenerateOverview() {
    setState({ status: 'loading' })
    try {
      const overview = await fetchRepositoryAiOverview(owner, repo)
      setState({ status: 'loaded', overview })

      void saveHistoryResult(owner, repo, { aiOverview: overview }).catch(
        (error) => {
          console.error('Failed to save AI overview to history', error)
        },
      )
    } catch (error) {
      setState({ status: 'error', message: (error as Error).message })
    }
  }

  return (
    <section className="card insight-panel">
      <h2 className="insight-panel-title">AI Repository Overview</h2>

      {state.status === 'idle' && (
        <div className="insight-panel-body">
          <p className="section-meta">Understand this repository with AI.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGenerateOverview}
          >
            Generate AI Overview
          </button>
        </div>
      )}

      {state.status === 'loading' && (
        <div className="state-banner">
          <span className="spinner" aria-hidden="true" />
          <span>Generating repository overview...</span>
        </div>
      )}

      {state.status === 'error' && (
        <div className="state-banner-card is-error">
          <p>Could not generate the AI overview: {state.message}</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleGenerateOverview}
          >
            Try again
          </button>
        </div>
      )}

      {state.status === 'loaded' && (
        <AiOverviewResult owner={owner} repo={repo} overview={state.overview} />
      )}
    </section>
  )
}

export function AiOverviewResult({
  owner,
  repo,
  overview,
}: {
  owner: string
  repo: string
  overview: AiOverviewData
}) {
  function handleExportOverview() {
    const markdown = formatAiOverviewAsMarkdown(owner, repo, overview)
    downloadMarkdownFile(`${owner}-${repo}-ai-overview.md`, markdown)
  }

  return (
    <div className="section-body insight-content">
      <h3>Summary</h3>
      <p>{overview.summary.purpose}</p>
      {overview.summary.primaryTechnologies.length > 0 ? (
        <>
          <p className="insight-label">Primary technologies</p>
          <div className="badge-row">
            {overview.summary.primaryTechnologies.map((technology) => (
              <span key={technology} className="badge">
                {technology}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p className="section-meta">No primary technologies identified.</p>
      )}

      <h3>Architecture</h3>
      <p>{overview.architecture.description}</p>
      {overview.architecture.layers.length > 0 && (
        <ul>
          {overview.architecture.layers.map((layer) => {
            const { label, detail } = splitArchitectureLayer(layer)
            return (
              <li key={layer} className="insight-item">
                <strong>{label}</strong>
                {detail && <span className="section-meta">{detail}</span>}
              </li>
            )
          })}
        </ul>
      )}

      <h3>Codebase Structure</h3>
      {overview.codebaseStructure.length === 0 ? (
        <p>No specific structure notes.</p>
      ) : (
        <ul>
          {overview.codebaseStructure.map((entry) => (
            <li key={entry.path} className="insight-item">
              <span className="mono">{entry.path}</span>
              <span className="section-meta">{entry.explanation}</span>
            </li>
          ))}
        </ul>
      )}

      <h3>Key Flows</h3>
      {overview.keyFlows.length === 0 ? (
        <p>Not enough evidence to identify key flows.</p>
      ) : (
        <ul>
          {overview.keyFlows.map((flow) => (
            <li key={flow.name} className="insight-item">
              <strong>{flow.name}</strong>
              <span>{flow.description}</span>
              <span className="section-meta">{flow.evidence}</span>
            </li>
          ))}
        </ul>
      )}

      <h3>Important Files</h3>
      {overview.importantFiles.length === 0 ? (
        <p>No additional file notes.</p>
      ) : (
        <ul>
          {overview.importantFiles.map((file) => (
            <li key={file.path} className="insight-item">
              <span className="mono">{file.path}</span>
              <span className="section-meta">{file.why}</span>
            </li>
          ))}
        </ul>
      )}

      <h3>Developer Onboarding</h3>
      <p>Start here: {overview.onboarding.startHere}</p>
      <p className="section-meta">
        Next steps: {overview.onboarding.nextSteps}
      </p>
      {overview.onboarding.keyAreas.length > 0 && (
        <ul>
          {overview.onboarding.keyAreas.map((area) => (
            <li key={area}>{area}</li>
          ))}
        </ul>
      )}

      <h3>Technical Observations</h3>
      {overview.technicalObservations.length === 0 ? (
        <p>No additional observations.</p>
      ) : (
        <ul>
          {overview.technicalObservations.map((observation) => (
            <li key={observation}>{observation}</li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="btn btn-secondary btn-sm insight-export"
        onClick={handleExportOverview}
      >
        <DownloadIcon />
        Export as Markdown
      </button>
    </div>
  )
}

export default AiOverview
