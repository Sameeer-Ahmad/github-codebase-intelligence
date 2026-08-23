import type { RepositoryAnalysis } from '../analysis/types.js'

const README_CONTEXT_MAX_LENGTH = 3000
const MAX_CHARS_PER_SOURCE_FILE = 4000
const MAX_TOTAL_SOURCE_CHARS = 16000

export function buildAdvancedContext(
  analysis: RepositoryAnalysis,
  readmeContent: string | null,
  sourceFiles: Record<string, string>,
): string {
  const lines: string[] = []

  lines.push(`Repository: ${analysis.repository.fullName}`)
  lines.push(
    `Description: ${analysis.repository.description ?? 'none provided'}`,
  )
  lines.push(
    `Primary language (from GitHub): ${analysis.repository.language ?? 'unknown'}`,
  )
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

  if (readmeContent) {
    lines.push('README content (truncated):')
    lines.push(truncate(readmeContent, README_CONTEXT_MAX_LENGTH))
  } else {
    lines.push('No README content is available for this repository.')
  }
  lines.push('')

  lines.push(buildSourceFilesSection(sourceFiles))

  return lines.join('\n')
}

function buildSourceFilesSection(sourceFiles: Record<string, string>): string {
  const paths = Object.keys(sourceFiles)
  if (paths.length === 0) {
    return 'No source file contents are available for this repository.'
  }

  const lines: string[] = [
    'Selected source file contents (bounded, truncated):',
  ]
  let totalChars = 0

  for (const path of paths) {
    const remainingBudget = MAX_TOTAL_SOURCE_CHARS - totalChars
    if (remainingBudget <= 0) {
      lines.push('')
      lines.push(
        '(remaining source files omitted - total character budget reached)',
      )
      break
    }

    const perFileLimit = Math.min(MAX_CHARS_PER_SOURCE_FILE, remainingBudget)
    const content = truncate(sourceFiles[path], perFileLimit)
    totalChars += content.length

    lines.push('')
    lines.push(`--- ${path} ---`)
    lines.push(content)
  }

  return lines.join('\n')
}

function truncate(content: string, maxLength: number): string {
  return content.length > maxLength
    ? `${content.slice(0, maxLength)}...`
    : content
}
