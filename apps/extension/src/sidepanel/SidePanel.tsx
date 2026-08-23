import { useEffect, useState } from 'react'
import { useActiveTabRepository } from '../hooks/useActiveTabRepository'
import {
  fetchRepositoryAnalysis,
  type RepositoryAnalysis,
} from '../lib/apiClient'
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

type AnalysisState =
  | { status: 'loading' }
  | { status: 'loaded'; analysis: RepositoryAnalysis }
  | { status: 'error'; message: string }

function useRepositoryAnalysis(
  owner: string | undefined,
  repo: string | undefined,
) {
  const [state, setState] = useState<AnalysisState>({ status: 'loading' })

  const repositoryKey = owner && repo ? `${owner}/${repo}` : undefined
  const [trackedRepositoryKey, setTrackedRepositoryKey] =
    useState(repositoryKey)

  if (repositoryKey !== trackedRepositoryKey) {
    setTrackedRepositoryKey(repositoryKey)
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
  }, [owner, repo])

  return state
}

function SidePanel() {
  const { isLoading: isDetectingRepository, repository } =
    useActiveTabRepository()
  const analysisState = useRepositoryAnalysis(
    repository?.owner,
    repository?.repo,
  )

  return (
    <div>
      <header>
        <span>GitHub Codebase Intelligence</span>
        {repository && (
          <p>
            {repository.owner}/{repository.repo}
          </p>
        )}
      </header>

      <div>
        {isDetectingRepository && <p>Checking the current page...</p>}

        {!isDetectingRepository && !repository && (
          <p>
            No GitHub repository detected. Visit a public repository to
            analyze it.
          </p>
        )}

        {repository && (
          <>
            {analysisState.status === 'loading' && (
              <p>Analyzing repository...</p>
            )}

            {analysisState.status === 'error' && (
              <p>
                Could not load repository analysis: {analysisState.message}
              </p>
            )}

            {analysisState.status === 'loaded' && (
              <div>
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

        <History />
      </div>
    </div>
  )
}

export default SidePanel
