import type {
  ImportantDirectory,
  ImportantFile,
  LearningPathStep,
} from './types.js'
import { getBasename } from './pathUtils.js'
import {
  MANIFEST_FILES,
  README_FILENAME_PATTERN,
  SOURCE_DIRECTORY_NAMES,
} from './knownFiles.js'

type StepWithoutNumber = {
  title: string
  path: string | null
  reason: string
}

export function buildLearningPath(input: {
  importantFiles: ImportantFile[]
  importantDirectories: ImportantDirectory[]
}): LearningPathStep[] {
  const steps: StepWithoutNumber[] = []
  const usedFilePaths = new Set<string>()
  const usedDirectoryPaths = new Set<string>()

  const readme = input.importantFiles.find((file) =>
    README_FILENAME_PATTERN.test(getBasename(file.path)),
  )
  if (readme) {
    steps.push({
      title: 'Read the README',
      path: readme.path,
      reason: 'Understand what the project does and how to get started',
    })
    usedFilePaths.add(readme.path)
  }

  const manifest = input.importantFiles.find(
    (file) => getBasename(file.path) in MANIFEST_FILES,
  )
  if (manifest) {
    steps.push({
      title: 'Review the project manifest',
      path: manifest.path,
      reason: 'See dependencies, scripts, and project metadata',
    })
    usedFilePaths.add(manifest.path)
  }

  const sourceDirectory = pickPreferredSourceDirectory(
    input.importantDirectories,
  )
  if (sourceDirectory) {
    steps.push({
      title: 'Explore the source directory',
      path: sourceDirectory.path,
      reason: 'Browse the main application code',
    })
    usedDirectoryPaths.add(sourceDirectory.path)
  }

  const entryPoint = input.importantFiles.find(
    (file) =>
      file.reason === 'Application entry point' &&
      !isAppComponentFile(file.path),
  )
  if (entryPoint) {
    steps.push({
      title: 'Find the application entry point',
      path: entryPoint.path,
      reason: 'Where the application starts running',
    })
    usedFilePaths.add(entryPoint.path)
  }

  const rootComponent = input.importantFiles.find(
    (file) =>
      file.reason === 'Application entry point' &&
      isAppComponentFile(file.path),
  )
  if (rootComponent) {
    steps.push({
      title: 'Look at the root component',
      path: rootComponent.path,
      reason: 'The top-level component the app renders',
    })
    usedFilePaths.add(rootComponent.path)
  }

  const routingOrState = input.importantFiles.find(
    (file) =>
      file.reason === 'Routing configuration' ||
      file.reason === 'State management setup',
  )
  if (routingOrState) {
    steps.push({
      title: 'Review routing and state management',
      path: routingOrState.path,
      reason: routingOrState.reason,
    })
    usedFilePaths.add(routingOrState.path)
  }

  const servicesOrFirebase = input.importantFiles.find(
    (file) =>
      file.reason === 'Firebase configuration' ||
      file.reason === 'API/service configuration',
  )
  if (servicesOrFirebase) {
    steps.push({
      title: 'Check services and external integrations',
      path: servicesOrFirebase.path,
      reason: servicesOrFirebase.reason,
    })
    usedFilePaths.add(servicesOrFirebase.path)
  }

  const configFile = input.importantFiles.find(
    (file) =>
      !usedFilePaths.has(file.path) && /configuration/i.test(file.reason),
  )
  if (configFile) {
    steps.push({
      title: 'Check the configuration',
      path: configFile.path,
      reason: configFile.reason,
    })
    usedFilePaths.add(configFile.path)
  }

  const testDirectory = input.importantDirectories.find(
    (directory) => directory.reason === 'Test directory',
  )
  if (testDirectory) {
    steps.push({
      title: 'Look at the tests',
      path: testDirectory.path,
      reason: 'See how the project verifies its behavior',
    })
  }

  const otherSourceDirectory = input.importantDirectories.find(
    (directory) =>
      directory.reason === 'Likely primary source directory' &&
      !usedDirectoryPaths.has(directory.path),
  )
  if (otherSourceDirectory) {
    steps.push({
      title: 'Explore additional feature directories',
      path: otherSourceDirectory.path,
      reason: 'Another recognized source directory',
    })
  }

  const learningPath: LearningPathStep[] = []
  for (let index = 0; index < steps.length; index++) {
    learningPath.push({ step: index + 1, ...steps[index] })
  }

  return learningPath
}

function isAppComponentFile(path: string): boolean {
  return getBasename(path).startsWith('App.')
}

function pickPreferredSourceDirectory(
  directories: ImportantDirectory[],
): ImportantDirectory | undefined {
  let best: ImportantDirectory | undefined

  for (const directory of directories) {
    if (directory.reason !== 'Likely primary source directory') {
      continue
    }
    if (!best || sourcePreferenceRank(directory) < sourcePreferenceRank(best)) {
      best = directory
    }
  }

  return best
}

function sourcePreferenceRank(directory: ImportantDirectory): number {
  const rank = SOURCE_DIRECTORY_NAMES.indexOf(
    getBasename(directory.path).toLowerCase(),
  )
  return rank === -1 ? SOURCE_DIRECTORY_NAMES.length : rank
}
