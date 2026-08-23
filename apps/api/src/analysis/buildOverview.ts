import type { Repository } from '../types/repository.js'
import type { RepositoryOverview } from './types.js'

const README_SUMMARY_MAX_LENGTH = 300

export function buildOverview(input: {
  repository: Repository
  readmeContent: string | null
}): RepositoryOverview {
  return {
    description: input.repository.description,
    readmeSummary: input.readmeContent
      ? summarizeReadme(input.readmeContent)
      : null,
    primaryLanguage: input.repository.language,
    defaultBranch: input.repository.defaultBranch,
  }
}

function summarizeReadme(readmeContent: string): string | null {
  const lines = readmeContent.split('\n')

  for (const line of lines) {
    const trimmed = line.trim()
    const isHeading = trimmed.startsWith('#')
    const isBadgeOrImage = trimmed.startsWith('[![') || trimmed.startsWith('![')

    if (trimmed.length > 0 && !isHeading && !isBadgeOrImage) {
      return trimmed.length > README_SUMMARY_MAX_LENGTH
        ? `${trimmed.slice(0, README_SUMMARY_MAX_LENGTH)}...`
        : trimmed
    }
  }

  return null
}
