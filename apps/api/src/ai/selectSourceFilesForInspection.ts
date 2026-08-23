import type { ImportantFile } from '../analysis/types.js'

export const MAX_SOURCE_FILES = 5

const PRIORITY_REASONS = [
  'Application entry point',
  'Routing configuration',
  'State management setup',
  'API/service configuration',
  'Firebase configuration',
]

export function selectSourceFilesForInspection(
  importantFiles: ImportantFile[],
): string[] {
  const selected: string[] = []

  for (const reason of PRIORITY_REASONS) {
    for (const file of importantFiles) {
      if (selected.length >= MAX_SOURCE_FILES) {
        return selected
      }
      if (file.reason === reason && !selected.includes(file.path)) {
        selected.push(file.path)
      }
    }
  }

  return selected
}
