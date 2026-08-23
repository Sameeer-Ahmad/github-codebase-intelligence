export type Repository = {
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

export type RepositoryTreeEntry = {
  path: string
  type: 'file' | 'directory' | 'submodule'
  size: number | null
}

export type RepositoryTree = {
  entries: RepositoryTreeEntry[]
  truncated: boolean
}
