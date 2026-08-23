import type { RepositoryTree } from '../types/repository.js'
import { getBasename, getDirectChildren } from './pathUtils.js'
import { MANIFEST_FILES, OTHER_HIGH_PRIORITY_FILES } from './knownFiles.js'

const PROJECT_INDICATOR_FILENAMES = [
  ...Object.keys(MANIFEST_FILES),
  ...Object.keys(OTHER_HIGH_PRIORITY_FILES),
]

export function detectProjectRoot(tree: RepositoryTree): string {
  const rootChildren = getDirectChildren(tree, '')
  const rootFileNames = new Set(
    rootChildren
      .filter((entry) => entry.type === 'file')
      .map((entry) => entry.path),
  )

  if (hasProjectIndicator(rootFileNames)) {
    return ''
  }

  const rootDirectories = rootChildren.filter(
    (entry) => entry.type === 'directory',
  )

  for (const directory of rootDirectories) {
    const childFileNames = new Set(
      getDirectChildren(tree, directory.path)
        .filter((entry) => entry.type === 'file')
        .map((entry) => getBasename(entry.path)),
    )

    if (hasProjectIndicator(childFileNames)) {
      return directory.path
    }
  }

  return ''
}

function hasProjectIndicator(fileNames: Set<string>): boolean {
  for (const filename of PROJECT_INDICATOR_FILENAMES) {
    if (fileNames.has(filename)) {
      return true
    }
  }
  return false
}
