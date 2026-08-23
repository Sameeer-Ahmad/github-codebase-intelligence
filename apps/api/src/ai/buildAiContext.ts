import type { RepositoryAnalysis } from '../analysis/types.js'

const README_CONTEXT_MAX_LENGTH = 3000

export function buildAiContext(
  analysis: RepositoryAnalysis,
  readmeContent: string | null,
): string {
  const lines: string[] = []

  lines.push(`Repository: ${analysis.repository.fullName}`)
  lines.push(
    `Description: ${analysis.repository.description ?? 'none provided'}`,
  )
  lines.push(
    `Primary language (from GitHub): ${analysis.repository.language ?? 'unknown'}`,
  )
  lines.push(`License: ${analysis.repository.license ?? 'none declared'}`)
  lines.push('')

  lines.push('Detected technologies (name, category, evidence):')
  if (analysis.technologies.length === 0) {
    lines.push('(none detected)')
  }
  for (const technology of analysis.technologies) {
    lines.push(
      `- ${technology.name} (${technology.category}) - evidence: ${technology.evidence}`,
    )
  }
  lines.push('')

  lines.push(
    `Detected project directory: ${analysis.structure.projectRoot || '(repository root)'}`,
  )
  lines.push(
    `Top-level directories: ${analysis.structure.topLevelDirectories.join(', ') || '(none)'}`,
  )
  lines.push(
    `Top-level files: ${analysis.structure.topLevelFiles.join(', ') || '(none)'}`,
  )
  lines.push(`Total file count: ${analysis.structure.totalFileCount}`)
  lines.push('')

  lines.push('Important files (path, priority, reason):')
  if (analysis.importantFiles.length === 0) {
    lines.push('(none identified)')
  }
  for (const file of analysis.importantFiles) {
    lines.push(`- ${file.path} [${file.priority}] - ${file.reason}`)
  }
  lines.push('')

  lines.push('Important directories (path, priority, reason):')
  if (analysis.importantDirectories.length === 0) {
    lines.push('(none identified)')
  }
  for (const directory of analysis.importantDirectories) {
    lines.push(
      `- ${directory.path} [${directory.priority}] - ${directory.reason}`,
    )
  }
  lines.push('')

  lines.push(
    `Repository health score: ${analysis.health.score}/${analysis.health.maxScore}`,
  )
  for (const factor of analysis.health.factors) {
    lines.push(
      `- ${factor.name}: ${factor.passed ? 'yes' : 'no'} - ${factor.description}`,
    )
  }
  lines.push('')

  lines.push('Deterministic learning path already generated:')
  for (const step of analysis.learningPath) {
    lines.push(
      `${step.step}. ${step.title}${step.path ? ` (${step.path})` : ''} - ${step.reason}`,
    )
  }

  if (readmeContent) {
    lines.push('')
    lines.push('README content (truncated):')
    lines.push(truncate(readmeContent, README_CONTEXT_MAX_LENGTH))
  } else {
    lines.push('')
    lines.push('No README content is available for this repository.')
  }

  return lines.join('\n')
}

function truncate(content: string, maxLength: number): string {
  return content.length > maxLength
    ? `${content.slice(0, maxLength)}...`
    : content
}
