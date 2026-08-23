import * as githubClient from './githubClient.js'
import { transformRepository, transformTree } from './repositoryTransformer.js'
import { MANIFEST_FILES } from '../analysis/knownFiles.js'
import { detectProjectRoot } from '../analysis/detectProjectRoot.js'
import {
  findReadmePath,
  getBasename,
  getDirectChildren,
} from '../analysis/pathUtils.js'
import type { RepositoryTree } from '../types/repository.js'

const MANIFEST_FILENAMES = Object.keys(MANIFEST_FILES)

export async function getRepositoryAnalysisData(owner: string, repo: string) {
  const rawRepository = await githubClient.getRepository(owner, repo)
  const repository = transformRepository(rawRepository)

  const tree = await getTreeSafely(owner, repo, repository.defaultBranch)
  const projectRoot = detectProjectRoot(tree)
  const fileContents = await fetchHighValueFileContents(
    owner,
    repo,
    repository.defaultBranch,
    tree,
    projectRoot,
  )

  return { repository, tree, fileContents, projectRoot }
}

async function getTreeSafely(
  owner: string,
  repo: string,
  branch: string,
): Promise<RepositoryTree> {
  try {
    const rawTree = await githubClient.getRepositoryTree(owner, repo, branch)
    return transformTree(rawTree)
  } catch {
    return { entries: [], truncated: false }
  }
}

async function fetchHighValueFileContents(
  owner: string,
  repo: string,
  branch: string,
  tree: RepositoryTree,
  projectRoot: string,
): Promise<Record<string, string>> {
  const pathsToFetch: string[] = []

  const readmePath = findReadmePath(tree, projectRoot)
  if (readmePath) {
    pathsToFetch.push(readmePath)
  }

  for (const entry of getDirectChildren(tree, projectRoot)) {
    if (
      entry.type === 'file' &&
      MANIFEST_FILENAMES.includes(getBasename(entry.path))
    ) {
      pathsToFetch.push(entry.path)
    }
  }

  const fileContents: Record<string, string> = {}
  for (const path of pathsToFetch) {
    const content = await githubClient.getFileContent(owner, repo, branch, path)
    if (content !== null) {
      fileContents[path] = content
    }
  }

  return fileContents
}
