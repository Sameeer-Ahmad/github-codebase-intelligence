import { API_BASE_URL } from './config.js'

const API_V1_URL = `${API_BASE_URL}/api/v1`

export type RepositoryDetails = {
  name: string
  owner: string
  fullName: string
  description: string | null
  url: string
  homepage: string | null
  stars: number
  watchers: number
  forks: number
  openIssues: number
  sizeInKb: number
  defaultBranch: string
  language: string | null
  license: string | null
  visibility: string
  createdAt: string
  updatedAt: string
  pushedAt: string
}

export type Technology = {
  name: string
  category: 'language' | 'framework' | 'runtime' | 'tool'
  evidence: string
}

export type RepositoryStructure = {
  topLevelDirectories: string[]
  topLevelFiles: string[]
  totalFileCount: number
  truncated: boolean
}

export type ImportantFile = {
  path: string
  priority: 'high' | 'medium'
  reason: string
}

export type ImportantDirectory = {
  path: string
  priority: 'high' | 'medium'
  reason: string
}

export type RepositoryOverview = {
  description: string | null
  readmeSummary: string | null
  primaryLanguage: string | null
  defaultBranch: string
}

export type HealthFactor = {
  name: string
  passed: boolean
  points: number
  description: string
}

export type RepositoryHealth = {
  score: number
  maxScore: number
  factors: HealthFactor[]
}

export type LearningPathStep = {
  step: number
  title: string
  path: string | null
  reason: string
}

export type RepositoryAnalysis = {
  repository: RepositoryDetails
  overview: RepositoryOverview
  technologies: Technology[]
  structure: RepositoryStructure
  importantFiles: ImportantFile[]
  importantDirectories: ImportantDirectory[]
  health: RepositoryHealth
  learningPath: LearningPathStep[]
}

export async function fetchRepositoryAnalysis(
  owner: string,
  repo: string,
): Promise<RepositoryAnalysis> {
  const response = await fetch(
    `${API_V1_URL}/repositories/${owner}/${repo}/analysis`,
  )
  const body = await response.json()

  if (!response.ok || !body.success) {
    throw new Error(body?.error ?? 'Failed to load repository analysis')
  }

  return body.data as RepositoryAnalysis
}

export type AiOverview = {
  summary: { purpose: string; primaryTechnologies: string[] }
  architecture: { description: string; layers: string[] }
  codebaseStructure: Array<{ path: string; explanation: string }>
  keyFlows: Array<{ name: string; description: string; evidence: string }>
  importantFiles: Array<{ path: string; why: string }>
  onboarding: { startHere: string; nextSteps: string; keyAreas: string[] }
  technicalObservations: string[]
}

export async function fetchRepositoryAiOverview(
  owner: string,
  repo: string,
): Promise<AiOverview> {
  const response = await fetch(
    `${API_V1_URL}/repositories/${owner}/${repo}/ai-overview`,
  )
  const body = await response.json()

  if (!response.ok || !body.success) {
    throw new Error(body?.error ?? 'Failed to generate the AI overview')
  }

  return body.data as AiOverview
}

export type AdvancedAnalysis = {
  architecture: { layers: string[]; relationships: string }
  dependencies: Array<{ name: string; role: string; relationships: string }>
  applicationFlows: Array<{
    name: string
    entryPoint: string
    description: string
    relevantFiles: string[]
    evidence: string
  }>
  changeGuide: Array<{
    area: string
    files: Array<{ path: string; why: string }>
    startHere: string
  }>
  risks: Array<{ area: string; concern: string; evidence: string }>
}

export async function fetchRepositoryAdvancedAnalysis(
  owner: string,
  repo: string,
): Promise<AdvancedAnalysis> {
  const response = await fetch(
    `${API_V1_URL}/repositories/${owner}/${repo}/advanced-analysis`,
  )
  const body = await response.json()

  if (!response.ok || !body.success) {
    throw new Error(body?.error ?? 'Failed to generate the advanced analysis')
  }

  return body.data as AdvancedAnalysis
}
