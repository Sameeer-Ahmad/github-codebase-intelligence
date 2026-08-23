import type { RepositoryTree } from '../types/repository.js'
import type { DetectionResult } from './types.js'
import {
  getBasename,
  getDirectChildren,
  getEntriesUnder,
  parseJsonSafely,
} from './pathUtils.js'
import {
  TEST_CONFIG_PATTERNS,
  TEST_DIRECTORY_NAMES,
  TEST_FILE_PATTERN,
} from './knownFiles.js'

const DEFAULT_NPM_TEST_SCRIPT = 'echo "Error: no test specified" && exit 1'

export function detectTestSupport(
  tree: RepositoryTree,
  projectRoot: string,
  packageJsonContent: string | undefined,
): DetectionResult {
  for (const child of getDirectChildren(tree, projectRoot)) {
    const name = getBasename(child.path)

    if (
      child.type === 'directory' &&
      TEST_DIRECTORY_NAMES.includes(name.toLowerCase())
    ) {
      return { detected: true, evidence: `${child.path}/ directory` }
    }

    if (child.type === 'file') {
      for (const pattern of TEST_CONFIG_PATTERNS) {
        if (pattern.test(name)) {
          return { detected: true, evidence: `${child.path} present` }
        }
      }
    }
  }

  const testFile = getEntriesUnder(tree, projectRoot).find(
    (entry) =>
      entry.type === 'file' && TEST_FILE_PATTERN.test(getBasename(entry.path)),
  )
  if (testFile) {
    return { detected: true, evidence: `${testFile.path} present` }
  }

  const testScript = getPackageJsonTestScript(packageJsonContent)
  if (testScript) {
    return {
      detected: true,
      evidence: `package.json "scripts.test": ${testScript}`,
    }
  }

  return { detected: false, evidence: null }
}

function getPackageJsonTestScript(content: string | undefined): string | null {
  const packageJson = parseJsonSafely(content)
  const scripts = packageJson?.scripts

  if (!scripts || typeof scripts !== 'object') {
    return null
  }

  const testScript = (scripts as Record<string, unknown>).test
  if (
    typeof testScript === 'string' &&
    testScript.trim() !== DEFAULT_NPM_TEST_SCRIPT
  ) {
    return testScript
  }

  return null
}
