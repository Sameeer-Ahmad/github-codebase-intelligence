import { useState } from 'react'
import {
  fetchRepositoryAdvancedAnalysis,
  type AdvancedAnalysis,
} from '../../lib/apiClient'
import { saveHistoryResult } from '../../lib/historyStorage'
import { formatAdvancedAnalysisAsMarkdown } from '../../lib/formatAsMarkdown'
import { downloadMarkdownFile } from '../../lib/downloadMarkdown'
import { splitArchitectureLayer } from '../../lib/formatArchitectureLayer'
import DownloadIcon from '../../components/DownloadIcon'

type AdvancedInsightsState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'loaded'; analysis: AdvancedAnalysis }
  | { status: 'error'; message: string }

function AdvancedInsights({ owner, repo }: { owner: string; repo: string }) {
  const [state, setState] = useState<AdvancedInsightsState>({ status: 'idle' })

  async function handleGenerateInsights() {
    setState({ status: 'loading' })
    try {
      const analysis = await fetchRepositoryAdvancedAnalysis(owner, repo)
      setState({ status: 'loaded', analysis })

      void saveHistoryResult(owner, repo, { advancedAnalysis: analysis }).catch(
        (error) => {
          console.error('Failed to save advanced analysis to history', error)
        },
      )
    } catch (error) {
      setState({ status: 'error', message: (error as Error).message })
    }
  }

  return (
    <section className="card insight-panel">
      <h2 className="insight-panel-title">Advanced Intelligence</h2>

      {state.status === 'idle' && (
        <div className="insight-panel-body">
          <p className="section-meta">
            Understand how this repository works and where to make changes.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleGenerateInsights}
          >
            Generate Advanced Insights
          </button>
        </div>
      )}

      {state.status === 'loading' && (
        <div className="state-banner">
          <span className="spinner" aria-hidden="true" />
          <span>Generating advanced insights...</span>
        </div>
      )}

      {state.status === 'error' && (
        <div className="state-banner-card is-error">
          <p>Could not generate advanced insights: {state.message}</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleGenerateInsights}
          >
            Try again
          </button>
        </div>
      )}

      {state.status === 'loaded' && (
        <AdvancedInsightsResult
          owner={owner}
          repo={repo}
          analysis={state.analysis}
        />
      )}
    </section>
  )
}

export function AdvancedInsightsResult({
  owner,
  repo,
  analysis,
}: {
  owner: string
  repo: string
  analysis: AdvancedAnalysis
}) {
  function handleExportInsights() {
    const markdown = formatAdvancedAnalysisAsMarkdown(owner, repo, analysis)
    downloadMarkdownFile(`${owner}-${repo}-advanced-intelligence.md`, markdown)
  }

  return (
    <div className="section-body insight-content">
      <h3>Architecture</h3>
      <p>{analysis.architecture.relationships}</p>
      {analysis.architecture.layers.length > 0 && (
        <ul>
          {analysis.architecture.layers.map((layer) => {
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

      <h3>Dependencies</h3>
      {analysis.dependencies.length === 0 ? (
        <p>No dependency insights available.</p>
      ) : (
        <ul>
          {analysis.dependencies.map((dependency) => (
            <li key={dependency.name} className="insight-item">
              <strong>{dependency.name}</strong>
              <span>{dependency.role}</span>
              <span className="section-meta">{dependency.relationships}</span>
            </li>
          ))}
        </ul>
      )}

      <h3>Application Flows</h3>
      {analysis.applicationFlows.length === 0 ? (
        <p>Not enough evidence to identify application flows.</p>
      ) : (
        <ul>
          {analysis.applicationFlows.map((flow) => (
            <li key={flow.name} className="insight-item">
              <strong>{flow.name}</strong>
              <span className="section-meta">
                Entry point: <span className="mono">{flow.entryPoint}</span>
              </span>
              <span>{flow.description}</span>
              {flow.relevantFiles.length > 0 && (
                <span className="section-meta">
                  Files:{' '}
                  <span className="mono">{flow.relevantFiles.join(', ')}</span>
                </span>
              )}
              <span className="section-meta">{flow.evidence}</span>
            </li>
          ))}
        </ul>
      )}

      <h3>Developer Change Guide</h3>
      {analysis.changeGuide.length === 0 ? (
        <p>Not enough evidence to suggest where to start making changes.</p>
      ) : (
        <ul>
          {analysis.changeGuide.map((entry) => (
            <li key={entry.area} className="insight-item">
              <strong>{entry.area}</strong>
              <span className="section-meta">
                Start here: {entry.startHere}
              </span>
              <ul className="insight-sublist">
                {entry.files.map((file) => (
                  <li key={file.path}>
                    <span className="mono">{file.path}</span>
                    <span className="section-meta">{file.why}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}

      <h3>Risks &amp; Complexity</h3>
      {analysis.risks.length === 0 ? (
        <p>No specific risks or complexity concerns were identified.</p>
      ) : (
        <ul>
          {analysis.risks.map((risk) => (
            <li key={risk.area} className="insight-item">
              <strong>{risk.area}</strong>
              <span>{risk.concern}</span>
              <span className="section-meta">{risk.evidence}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="btn btn-secondary btn-sm insight-export"
        onClick={handleExportInsights}
      >
        <DownloadIcon />
        Export as Markdown
      </button>
    </div>
  )
}

export default AdvancedInsights
