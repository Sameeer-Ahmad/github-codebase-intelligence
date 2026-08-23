import type { RepositoryTree } from '../types/repository.js'
import type { DetectionResult } from './types.js'
import { getBasename, getDirectChildren, parseJsonSafely } from './pathUtils.js'
import { LINT_CONFIG_PATTERNS } from './knownFiles.js'

export function detectLinting(
  tree: RepositoryTree,
  projectRoot: string,
  packageJsonContent: string | undefined,
): DetectionResult {
  for (const child of getDirectChildren(tree, projectRoot)) {
    if (child.type !== 'file') {
      continue
    }

    const name = getBasename(child.path)
    for (const pattern of LINT_CONFIG_PATTERNS) {
      if (pattern.test(name)) {
        return { detected: true, evidence: `${child.path} present` }
      }
    }
  }

  const packageJson = parseJsonSafely(packageJsonContent)
  if (packageJson && 'eslintConfig' in packageJson) {
    return { detected: true, evidence: 'package.json "eslintConfig" field' }
  }

  return { detected: false, evidence: null }
}
