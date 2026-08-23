import type { RepositoryTree } from '../types/repository.js'
import type { DetectionResult } from './types.js'
import { CI_WORKFLOW_PATTERN } from './knownFiles.js'

export function detectCi(tree: RepositoryTree): DetectionResult {
  const workflowFile = tree.entries.find(
    (entry) => entry.type === 'file' && CI_WORKFLOW_PATTERN.test(entry.path),
  )

  if (workflowFile) {
    return { detected: true, evidence: `${workflowFile.path} present` }
  }

  return { detected: false, evidence: null }
}
