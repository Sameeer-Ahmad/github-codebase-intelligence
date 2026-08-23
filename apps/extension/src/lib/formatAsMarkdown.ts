import type { AdvancedAnalysis, AiOverview } from './apiClient'

function sanitizeLine(text: string): string {
  return text.replace(/\r?\n+/g, ' ').trim()
}

function sanitizeInline(text: string): string {
  return sanitizeLine(text).replace(/`/g, "'")
}

function listOrFallback(items: string[], fallback: string): string {
  return items.length > 0 ? items.map(sanitizeLine).join(', ') : fallback
}

export function formatAiOverviewAsMarkdown(
  owner: string,
  repo: string,
  overview: AiOverview,
): string {
  const lines: string[] = []

  lines.push(`# AI Repository Overview: ${owner}/${repo}`)
  lines.push('')

  lines.push('## Summary')
  lines.push(
    overview.summary.purpose
      ? sanitizeLine(overview.summary.purpose)
      : 'No summary available.',
  )
  lines.push('')
  lines.push(
    `**Primary technologies:** ${listOrFallback(overview.summary.primaryTechnologies, 'None identified.')}`,
  )
  lines.push('')

  lines.push('## Architecture')
  lines.push(
    overview.architecture.description
      ? sanitizeLine(overview.architecture.description)
      : 'No architecture description available.',
  )
  for (const layer of overview.architecture.layers) {
    lines.push(`- ${sanitizeLine(layer)}`)
  }
  lines.push('')

  lines.push('## Codebase Structure')
  if (overview.codebaseStructure.length === 0) {
    lines.push('No specific structure notes.')
  } else {
    for (const entry of overview.codebaseStructure) {
      lines.push(
        `- \`${sanitizeInline(entry.path)}\` — ${sanitizeLine(entry.explanation)}`,
      )
    }
  }
  lines.push('')

  lines.push('## Key Flows')
  if (overview.keyFlows.length === 0) {
    lines.push('Not enough evidence to identify key flows.')
  } else {
    for (const flow of overview.keyFlows) {
      lines.push(
        `- **${sanitizeInline(flow.name)}**: ${sanitizeLine(flow.description)} (${sanitizeLine(flow.evidence)})`,
      )
    }
  }
  lines.push('')

  lines.push('## Important Files')
  if (overview.importantFiles.length === 0) {
    lines.push('No additional file notes.')
  } else {
    for (const file of overview.importantFiles) {
      lines.push(
        `- \`${sanitizeInline(file.path)}\` — ${sanitizeLine(file.why)}`,
      )
    }
  }
  lines.push('')

  lines.push('## Developer Onboarding')
  lines.push(
    `**Start here:** ${overview.onboarding.startHere ? sanitizeLine(overview.onboarding.startHere) : 'Not specified.'}`,
  )
  lines.push('')
  lines.push(
    `**Next steps:** ${overview.onboarding.nextSteps ? sanitizeLine(overview.onboarding.nextSteps) : 'Not specified.'}`,
  )
  for (const area of overview.onboarding.keyAreas) {
    lines.push(`- ${sanitizeLine(area)}`)
  }
  lines.push('')

  lines.push('## Technical Observations')
  if (overview.technicalObservations.length === 0) {
    lines.push('No additional observations.')
  } else {
    for (const observation of overview.technicalObservations) {
      lines.push(`- ${sanitizeLine(observation)}`)
    }
  }

  return lines.join('\n')
}

export function formatAdvancedAnalysisAsMarkdown(
  owner: string,
  repo: string,
  analysis: AdvancedAnalysis,
): string {
  const lines: string[] = []

  lines.push(`# Advanced Intelligence: ${owner}/${repo}`)
  lines.push('')

  lines.push('## Architecture')
  lines.push(
    analysis.architecture.relationships
      ? sanitizeLine(analysis.architecture.relationships)
      : 'No architecture description available.',
  )
  for (const layer of analysis.architecture.layers) {
    lines.push(`- ${sanitizeLine(layer)}`)
  }
  lines.push('')

  lines.push('## Dependencies')
  if (analysis.dependencies.length === 0) {
    lines.push('No dependency insights available.')
  } else {
    for (const dependency of analysis.dependencies) {
      lines.push(
        `- **${sanitizeInline(dependency.name)}** — ${sanitizeLine(dependency.role)}: ${sanitizeLine(dependency.relationships)}`,
      )
    }
  }
  lines.push('')

  lines.push('## Application Flows')
  if (analysis.applicationFlows.length === 0) {
    lines.push('Not enough evidence to identify application flows.')
  } else {
    for (const flow of analysis.applicationFlows) {
      lines.push(`### ${sanitizeInline(flow.name)}`)
      lines.push(`- **Entry point:** \`${sanitizeInline(flow.entryPoint)}\``)
      lines.push(`- **Description:** ${sanitizeLine(flow.description)}`)
      if (flow.relevantFiles.length > 0) {
        lines.push(
          `- **Relevant files:** ${flow.relevantFiles.map((path) => `\`${sanitizeInline(path)}\``).join(', ')}`,
        )
      }
      lines.push(`- **Evidence:** ${sanitizeLine(flow.evidence)}`)
      lines.push('')
    }
  }

  lines.push('## Developer Change Guide')
  if (analysis.changeGuide.length === 0) {
    lines.push('Not enough evidence to suggest where to start making changes.')
  } else {
    for (const entry of analysis.changeGuide) {
      lines.push(`### ${sanitizeInline(entry.area)}`)
      lines.push(`- **Start here:** \`${sanitizeInline(entry.startHere)}\``)
      for (const file of entry.files) {
        lines.push(
          `  - \`${sanitizeInline(file.path)}\`: ${sanitizeLine(file.why)}`,
        )
      }
      lines.push('')
    }
  }

  lines.push('## Risks & Complexity')
  if (analysis.risks.length === 0) {
    lines.push('No specific risks or complexity concerns were identified.')
  } else {
    for (const risk of analysis.risks) {
      lines.push(
        `- **${sanitizeInline(risk.area)}**: ${sanitizeLine(risk.concern)} (${sanitizeLine(risk.evidence)})`,
      )
    }
  }

  return lines.join('\n')
}
