import type { Repository } from '../types/repository.js'
import type {
  DetectionResult,
  HealthFactor,
  RepositoryHealth,
} from './types.js'

const RECENT_ACTIVITY_MONTHS = 12

export function calculateHealthScore(input: {
  repository: Repository
  hasReadme: boolean
  hasManifest: boolean
  testSupport: DetectionResult
  hasTypeScript: boolean
  linting: DetectionResult
  formatting: DetectionResult
  ci: DetectionResult
  hasSourceDirectory: boolean
}): RepositoryHealth {
  const hasLicense = input.repository.license !== null
  const hasRecentActivity = isWithinLastMonths(
    input.repository.pushedAt,
    RECENT_ACTIVITY_MONTHS,
  )

  const factors: HealthFactor[] = [
    factor('README', input.hasReadme, 'Repository has a README file'),
    factor(
      'Dependency manifest',
      input.hasManifest,
      'Repository declares its dependencies (e.g. package.json)',
    ),
    factor(
      'Tests',
      input.testSupport.detected,
      describe('Repository has recognizable tests', input.testSupport.evidence),
    ),
    factor('Type safety', input.hasTypeScript, 'Repository uses TypeScript'),
    factor(
      'Linting',
      input.linting.detected,
      describe(
        'Repository has a linting configuration',
        input.linting.evidence,
      ),
    ),
    factor(
      'Formatting',
      input.formatting.detected,
      describe(
        'Repository has a code formatting configuration',
        input.formatting.evidence,
      ),
    ),
    factor(
      'CI configuration',
      input.ci.detected,
      describe('Repository has CI/CD configuration', input.ci.evidence),
    ),
    factor('License', hasLicense, 'Repository declares a license'),
    factor(
      'Recent activity',
      hasRecentActivity,
      `Repository was pushed to within the last ${RECENT_ACTIVITY_MONTHS} months`,
    ),
    factor(
      'Clear structure',
      input.hasSourceDirectory,
      'Repository has a recognizable source directory',
    ),
  ]

  let score = 0
  for (const healthFactor of factors) {
    score += healthFactor.points
  }

  return { score, maxScore: factors.length, factors }
}

function factor(
  name: string,
  passed: boolean,
  description: string,
): HealthFactor {
  return { name, passed, points: passed ? 1 : 0, description }
}

function describe(base: string, evidence: string | null): string {
  return evidence ? `${base} (${evidence})` : base
}

function isWithinLastMonths(isoDate: string, months: number): boolean {
  const pushedAt = new Date(isoDate)
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - months)
  return pushedAt >= cutoff
}
