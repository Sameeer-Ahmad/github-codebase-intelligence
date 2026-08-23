import { useActiveTabRepository } from '../hooks/useActiveTabRepository'
import BracketSparkLogo from '../components/BracketSparkLogo'
import './Popup.css'

async function openSidePanel() {
  const [activeTab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  })

  if (activeTab?.id) {
    await chrome.sidePanel.open({ tabId: activeTab.id })
    window.close()
  }
}

function Popup() {
  const { isLoading, repository } = useActiveTabRepository()

  return (
    <div className="popup">
      <header className="popup-header">
        <BracketSparkLogo size={22} />
        <div>
          <h1>GitHub Codebase Intelligence</h1>
          <p className="popup-tagline">AI-powered repository analysis</p>
        </div>
      </header>

      {isLoading && (
        <div className="state-banner">
          <span className="spinner" aria-hidden="true" />
          <span>Detecting repository...</span>
        </div>
      )}

      {!isLoading && repository && (
        <>
          <div className="repo-card">
            <span className="repo-card-status">
              <span className="status-dot" aria-hidden="true" />
              Repository detected
            </span>
            <p className="repo-card-name mono">
              {repository.owner}/{repository.repo}
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={openSidePanel}
          >
            View Repository Analysis
          </button>
        </>
      )}

      {!isLoading && !repository && (
        <div className="empty-state">
          <div className="empty-state-icon" aria-hidden="true">
            <BracketSparkLogo size={24} />
          </div>
          <p>Open a public GitHub repository to analyze its codebase.</p>
        </div>
      )}
    </div>
  )
}

export default Popup
