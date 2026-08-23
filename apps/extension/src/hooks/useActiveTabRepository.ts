import { useEffect, useState } from 'react'
import {
  parseGithubRepositoryUrl,
  type GithubRepository,
} from '../lib/githubRepository'

type ActiveTabRepository = {
  isLoading: boolean
  repository: GithubRepository | null
}

const hasChromeTabsApi = typeof chrome !== 'undefined' && !!chrome.tabs

export function useActiveTabRepository(): ActiveTabRepository {
  const [isLoading, setIsLoading] = useState(hasChromeTabsApi)
  const [repository, setRepository] = useState<GithubRepository | null>(null)

  useEffect(() => {
    if (!hasChromeTabsApi) {
      return
    }

    function detectActiveTabRepository() {
      chrome.tabs
        .query({ active: true, currentWindow: true })
        .then(([activeTab]) => {
          const detectedRepository = activeTab?.url
            ? parseGithubRepositoryUrl(activeTab.url)
            : null

          setRepository(detectedRepository)
          setIsLoading(false)
        })
    }

    detectActiveTabRepository()

    chrome.tabs.onActivated.addListener(detectActiveTabRepository)
    chrome.tabs.onUpdated.addListener(detectActiveTabRepository)

    return () => {
      chrome.tabs.onActivated.removeListener(detectActiveTabRepository)
      chrome.tabs.onUpdated.removeListener(detectActiveTabRepository)
    }
  }, [])

  return { isLoading, repository }
}
