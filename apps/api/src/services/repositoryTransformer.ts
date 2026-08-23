import type {
  GithubRepositoryResponse,
  GithubTreeResponse,
} from '../types/github.js'
import type {
  Repository,
  RepositoryTree,
  RepositoryTreeEntry,
} from '../types/repository.js'

export function transformRepository(raw: GithubRepositoryResponse): Repository {
  return {
    name: raw.name,
    owner: raw.owner.login,
    fullName: raw.full_name,
    description: raw.description,
    url: raw.html_url,
    homepage: raw.homepage,
    stars: raw.stargazers_count,
    watchers: raw.watchers_count,
    forks: raw.forks_count,
    openIssues: raw.open_issues_count,
    sizeInKb: raw.size,
    defaultBranch: raw.default_branch,
    language: raw.language,
    license: raw.license?.name ?? null,
    visibility: raw.visibility,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    pushedAt: raw.pushed_at,
  }
}

const TREE_ITEM_TYPE_MAP: Record<string, RepositoryTreeEntry['type']> = {
  blob: 'file',
  tree: 'directory',
  commit: 'submodule',
}

export function transformTree(raw: GithubTreeResponse): RepositoryTree {
  const entries = raw.tree.map((treeItem) => ({
    path: treeItem.path,
    type: TREE_ITEM_TYPE_MAP[treeItem.type] ?? 'file',
    size: treeItem.size ?? null,
  }))

  return {
    entries,
    truncated: raw.truncated,
  }
}
