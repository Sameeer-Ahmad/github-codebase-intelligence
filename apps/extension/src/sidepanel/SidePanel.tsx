import { useActiveTabRepository } from '../hooks/useActiveTabRepository'

function SidePanel() {
  const { isLoading, repository } = useActiveTabRepository()

  return (
    <div>
      {isLoading && <p>Checking the current page...</p>}
      {!isLoading && !repository && (
        <p>No GitHub repository detected. Visit a public repository to analyze it.</p>
      )}
      {repository && (
        <p>
          {repository.owner}/{repository.repo}
        </p>
      )}
    </div>
  )
}

export default SidePanel
