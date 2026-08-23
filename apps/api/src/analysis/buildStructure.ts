import type { RepositoryTree } from '../types/repository.js'
import type { RepositoryStructure } from './types.js'
import { getDirectChildren } from './pathUtils.js'

export function buildStructure(
  tree: RepositoryTree,
  projectRoot: string,
): RepositoryStructure {
  const directChildren = getDirectChildren(tree, projectRoot)

  const topLevelDirectories = directChildren
    .filter((entry) => entry.type === 'directory')
    .map((entry) => entry.path)
    .sort()

  const topLevelFiles = directChildren
    .filter((entry) => entry.type === 'file')
    .map((entry) => entry.path)
    .sort()

  const totalFileCount = tree.entries.filter(
    (entry) => entry.type === 'file',
  ).length

  return {
    projectRoot,
    topLevelDirectories,
    topLevelFiles,
    totalFileCount,
    truncated: tree.truncated,
  }
}
