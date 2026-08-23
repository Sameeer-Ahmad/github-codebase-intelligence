import type { Repository, RepositoryTree } from '../types/repository.js'

export type Technology = {
  name: string
  category: 'language' | 'framework' | 'runtime' | 'library' | 'tool'
  evidence: string
}

export type RepositoryStructure = {
  projectRoot: string
  topLevelDirectories: string[]
  topLevelFiles: string[]
  totalFileCount: number
  truncated: boolean
}

export type DetectionResult = {
  detected: boolean
  evidence: string | null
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
  repository: Repository
  overview: RepositoryOverview
  technologies: Technology[]
  structure: RepositoryStructure
  importantFiles: ImportantFile[]
  importantDirectories: ImportantDirectory[]
  health: RepositoryHealth
  learningPath: LearningPathStep[]
}

export type AnalysisInput = {
  repository: Repository
  tree: RepositoryTree
  fileContents: Record<string, string>
  projectRoot: string
}
