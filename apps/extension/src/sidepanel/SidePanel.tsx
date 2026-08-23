import { useEffect, useState } from 'react'
import { useActiveTabRepository } from '../hooks/useActiveTabRepository'
import {
  fetchRepositoryAnalysis,
  type RepositoryAnalysis,
} from '../lib/apiClient'
import BracketSparkLogo from '../components/BracketSparkLogo'
import RepositoryDetails from './RepositoryDetails'
import Overview from './analysis/Overview'
import Technologies from './analysis/Technologies'
import Health from './analysis/Health'
import Structure from './analysis/Structure'
import ImportantFiles from './analysis/ImportantFiles'
import LearningPath from './analysis/LearningPath'
import AiOverview from './analysis/AiOverview'
import AdvancedInsights from './analysis/AdvancedInsights'
import History from './analysis/History'
import './SidePanel.css'

type AnalysisState =
  | { status: 'loading' }
  | { status: 'loaded'; analysis: RepositoryAnalysis }
  | { status: 'error'; message: string }

function useRepositoryAnalysis(
  owner: string | undefined,
  repo: string | undefined,
) {
  const [state, setState] = useState<AnalysisState>({ status: 'loading' })
  const [retryCount, setRetryCount] = useState(0)

  const repositoryKey = owner && repo ? `${owner}/${repo}` : undefined
  const fetchKey = repositoryKey ? `${repositoryKey}:${retryCount}` : undefined
  const [trackedFetchKey, setTrackedFetchKey] = useState(fetchKey)

  if (fetchKey !== trackedFetchKey) {
    setTrackedFetchKey(fetchKey)
    setState({ status: 'loading' })
  }

  useEffect(() => {
    if (!owner || !repo) {
      return
    }

    let isCancelled = false

    fetchRepositoryAnalysis(owner, repo)
      .then((analysis) => {
        if (!isCancelled) {
          setState({ status: 'loaded', analysis })
        }
      })
      .catch((error: Error) => {
        if (!isCancelled) {
          setState({ status: 'error', message: error.message })
        }
      })

    return () => {
      isCancelled = true
    }
  }, [owner, repo, retryCount])

  function retry() {
    setRetryCount((count) => count + 1)
  }

  return { state, retry }
}

function SidePanel() {
  const { isLoading: isDetectingRepository, repository } =
    useActiveTabRepository()
  const { state: analysisState, retry: retryAnalysis } = useRepositoryAnalysis(
    repository?.owner,
    repository?.repo,
  )

  return (
    <div className="side-panel">
      <header className="panel-header">
        <div className="panel-header-brand">
          <BracketSparkLogo size={20} />
          <span className="panel-header-title">
            GitHub Codebase Intelligence
          </span>
        </div>
        {repository && (
          <p className="panel-header-repo mono">
            {repository.owner}/{repository.repo}
          </p>
        )}
      </header>

      <div className="panel-content">
        {isDetectingRepository && (
          <div className="state-banner">
            <span className="spinner" aria-hidden="true" />
            <span>Checking the current page...</span>
          </div>
        )}

        {!isDetectingRepository && !repository && (
          <div className="empty-state">
            <div className="empty-state-icon" aria-hidden="true">
              <BracketSparkLogo size={24} />
            </div>
            <p>
              No GitHub repository detected. Visit a public repository to
              analyze it.
            </p>
          </div>
        )}

        {repository && (
          <>
            {analysisState.status === 'loading' && (
              <div className="state-banner">
                <span className="spinner" aria-hidden="true" />
                <span>Analyzing repository...</span>
              </div>
            )}

            {analysisState.status === 'error' && (
              <div className="state-banner-card is-error">
                <p>
                  Could not load repository analysis: {analysisState.message}
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={retryAnalysis}
                >
                  Try again
                </button>
              </div>
            )}

            {analysisState.status === 'loaded' && (
              <div className="analysis-sections">
                <RepositoryDetails
                  repository={analysisState.analysis.repository}
                />
                <Overview overview={analysisState.analysis.overview} />
                <Technologies
                  technologies={analysisState.analysis.technologies}
                />
                <Health health={analysisState.analysis.health} />
                <Structure structure={analysisState.analysis.structure} />
                <ImportantFiles
                  importantFiles={analysisState.analysis.importantFiles}
                  importantDirectories={
                    analysisState.analysis.importantDirectories
                  }
                />
                <LearningPath
                  learningPath={analysisState.analysis.learningPath}
                />
              </div>
            )}

            <div className="panel-divider" />

            <AiOverview
              key={`${repository.owner}/${repository.repo}`}
              owner={repository.owner}
              repo={repository.repo}
            />

            <AdvancedInsights
              key={`advanced-${repository.owner}/${repository.repo}`}
              owner={repository.owner}
              repo={repository.repo}
            />
          </>
        )}

        <div className="panel-divider" />

        <History />
      </div>
    </div>
  )
}

export default SidePanel
