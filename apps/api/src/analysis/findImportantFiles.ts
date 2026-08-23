import type { RepositoryTree } from '../types/repository.js'
import type { ImportantDirectory, ImportantFile } from './types.js'
import { findReadmePath, getBasename, getDirectChildren } from './pathUtils.js'
import {
  CI_WORKFLOW_PATTERN,
  CONFIG_FILE_PATTERNS,
  DOCS_DIRECTORY_NAMES,
  ENTRY_POINT_FILENAMES,
  FEATURE_FILE_SIGNALS,
  MANIFEST_FILES,
  MEDIUM_PRIORITY_FILES,
  OTHER_HIGH_PRIORITY_FILES,
  SOURCE_DIRECTORY_NAMES,
  TEST_DIRECTORY_NAMES,
} from './knownFiles.js'

const HIGH_PRIORITY_FILES: Record<string, string> = {
  ...MANIFEST_FILES,
  ...OTHER_HIGH_PRIORITY_FILES,
}

export function findImportantFiles(
  tree: RepositoryTree,
  projectRoot: string,
): {
  importantFiles: ImportantFile[]
  importantDirectories: ImportantDirectory[]
} {
  const importantFiles: ImportantFile[] = []
  const importantDirectories: ImportantDirectory[] = []

  addReadme(tree, projectRoot, importantFiles)

  for (const child of getDirectChildren(tree, projectRoot)) {
    if (child.type === 'file') {
      const rankedFile = rankProjectFile(child.path)
      if (rankedFile) {
        importantFiles.push(rankedFile)
      }
    }

    if (child.type === 'directory') {
      const rankedDirectory = rankDirectory(child.path)
      if (rankedDirectory) {
        importantDirectories.push(rankedDirectory)
      }
    }
  }

  for (const directory of importantDirectories) {
    if (directory.reason === 'Likely primary source directory') {
      addEntryPointsAndFeatureFiles(tree, directory.path, importantFiles)
    }
  }

  addCiWorkflowDirectory(tree, importantDirectories)

  return { importantFiles, importantDirectories }
}

function addReadme(
  tree: RepositoryTree,
  projectRoot: string,
  importantFiles: ImportantFile[],
) {
  const readmePath = findReadmePath(tree, projectRoot)
  if (readmePath) {
    importantFiles.push({
      path: readmePath,
      priority: 'high',
      reason: 'Project overview and setup instructions',
    })
  }
}

function rankProjectFile(path: string): ImportantFile | null {
  const name = getBasename(path)

  const highPriorityReason = HIGH_PRIORITY_FILES[name]
  if (highPriorityReason) {
    return { path, priority: 'high', reason: highPriorityReason }
  }

  if (ENTRY_POINT_FILENAMES.includes(name)) {
    return { path, priority: 'high', reason: 'Application entry point' }
  }

  const mediumPriorityReason = MEDIUM_PRIORITY_FILES[name]
  if (mediumPriorityReason) {
    return { path, priority: 'medium', reason: mediumPriorityReason }
  }

  for (const configPattern of CONFIG_FILE_PATTERNS) {
    if (configPattern.pattern.test(name)) {
      return { path, priority: 'medium', reason: configPattern.reason }
    }
  }

  for (const feature of FEATURE_FILE_SIGNALS) {
    if (feature.pattern.test(name)) {
      return { path, priority: 'medium', reason: feature.reason }
    }
  }

  return null
}

function rankDirectory(path: string): ImportantDirectory | null {
  const name = getBasename(path).toLowerCase()

  if (SOURCE_DIRECTORY_NAMES.includes(name)) {
    return { path, priority: 'high', reason: 'Likely primary source directory' }
  }

  if (TEST_DIRECTORY_NAMES.includes(name)) {
    return { path, priority: 'medium', reason: 'Test directory' }
  }

  if (DOCS_DIRECTORY_NAMES.includes(name)) {
    return { path, priority: 'medium', reason: 'Documentation directory' }
  }

  return null
}

function addEntryPointsAndFeatureFiles(
  tree: RepositoryTree,
  sourceDirectoryPath: string,
  importantFiles: ImportantFile[],
) {
  for (const child of getDirectChildren(tree, sourceDirectoryPath)) {
    if (child.type !== 'file') {
      continue
    }

    const name = getBasename(child.path)

    if (ENTRY_POINT_FILENAMES.includes(name)) {
      importantFiles.push({
        path: child.path,
        priority: 'high',
        reason: 'Application entry point',
      })
      continue
    }

    for (const feature of FEATURE_FILE_SIGNALS) {
      if (feature.pattern.test(name)) {
        importantFiles.push({
          path: child.path,
          priority: 'medium',
          reason: feature.reason,
        })
        break
      }
    }
  }
}

function addCiWorkflowDirectory(
  tree: RepositoryTree,
  importantDirectories: ImportantDirectory[],
) {
  const hasWorkflow = tree.entries.some(
    (entry) => entry.type === 'file' && CI_WORKFLOW_PATTERN.test(entry.path),
  )

  if (hasWorkflow) {
    importantDirectories.push({
      path: '.github/workflows',
      priority: 'medium',
      reason: 'CI/CD configuration (GitHub Actions)',
    })
  }
}
