import type {
  RepositoryTree,
  RepositoryTreeEntry,
} from '../types/repository.js'
import { README_FILENAME_PATTERN } from './knownFiles.js'

export function joinPath(basePath: string, name: string): string {
  return basePath ? `${basePath}/${name}` : name
}

export function getBasename(path: string): string {
  const slashIndex = path.lastIndexOf('/')
  return slashIndex === -1 ? path : path.slice(slashIndex + 1)
}

export function getDirectChildren(
  tree: RepositoryTree,
  basePath: string,
): RepositoryTreeEntry[] {
  const prefix = basePath ? `${basePath}/` : ''
  const children: RepositoryTreeEntry[] = []

  for (const entry of tree.entries) {
    if (!entry.path.startsWith(prefix)) {
      continue
    }
    const remainder = entry.path.slice(prefix.length)
    if (remainder.length === 0 || remainder.includes('/')) {
      continue
    }
    children.push(entry)
  }

  return children
}

export function getEntriesUnder(
  tree: RepositoryTree,
  basePath: string,
): RepositoryTreeEntry[] {
  const prefix = basePath ? `${basePath}/` : ''
  const entries: RepositoryTreeEntry[] = []

  for (const entry of tree.entries) {
    if (basePath === '' || entry.path.startsWith(prefix)) {
      entries.push(entry)
    }
  }

  return entries
}

export function resolveFileContent(
  fileContents: Record<string, string>,
  projectRoot: string,
  filename: string,
): string | undefined {
  return fileContents[joinPath(projectRoot, filename)]
}

export function findReadmePath(
  tree: RepositoryTree,
  projectRoot: string,
): string | undefined {
  const rootReadme = getDirectChildren(tree, '').find(
    (entry) =>
      entry.type === 'file' && README_FILENAME_PATTERN.test(entry.path),
  )
  if (rootReadme) {
    return rootReadme.path
  }

  if (!projectRoot) {
    return undefined
  }

  const projectReadme = getDirectChildren(tree, projectRoot).find(
    (entry) =>
      entry.type === 'file' &&
      README_FILENAME_PATTERN.test(getBasename(entry.path)),
  )
  return projectReadme?.path
}

export function parseJsonSafely(
  content: string | undefined,
): Record<string, unknown> | null {
  if (!content) {
    return null
  }

  try {
    const parsed: unknown = JSON.parse(content)
    return parsed !== null && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}
