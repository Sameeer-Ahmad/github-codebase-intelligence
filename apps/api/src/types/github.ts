export type GithubRepositoryResponse = {
  name: string
  full_name: string
  description: string | null
  html_url: string
  homepage: string | null
  stargazers_count: number
  watchers_count: number
  forks_count: number
  open_issues_count: number
  size: number
  default_branch: string
  language: string | null
  license: { name: string } | null
  visibility: string
  created_at: string
  updated_at: string
  pushed_at: string
  owner: { login: string }
}

export type GithubTreeItem = {
  path: string
  type: 'blob' | 'tree' | 'commit'
  size?: number
}

export type GithubTreeResponse = {
  tree: GithubTreeItem[]
  truncated: boolean
}
