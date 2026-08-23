import type { AnalysisInput, RepositoryAnalysis } from './types.js'
import { getBasename } from './pathUtils.js'
import { MANIFEST_FILES, README_FILENAME_PATTERN } from './knownFiles.js'
import { buildStructure } from './buildStructure.js'
import { findImportantFiles } from './findImportantFiles.js'
import { detectTechnologies } from './detectTechnologies.js'
import { detectTestSupport } from './detectTestSupport.js'
import { detectLinting } from './detectLinting.js'
import { detectFormatting } from './detectFormatting.js'
import { detectCi } from './detectCi.js'
import { buildOverview } from './buildOverview.js'
import { calculateHealthScore } from './calculateHealthScore.js'
import { buildLearningPath } from './buildLearningPath.js'

export function analyzeRepository(input: AnalysisInput): RepositoryAnalysis {
  const { repository, tree, fileContents, projectRoot } = input

  const structure = buildStructure(tree, projectRoot)
  const { importantFiles, importantDirectories } = findImportantFiles(
    tree,
    projectRoot,
  )

  const technologies = detectTechnologies({
    primaryLanguage: repository.language,
    tree,
    projectRoot,
    fileContents,
  })

  const packageJsonContent = resolveFileContentForProject(
    fileContents,
    importantFiles,
  )

  const testSupport = detectTestSupport(tree, projectRoot, packageJsonContent)
  const linting = detectLinting(tree, projectRoot, packageJsonContent)
  const formatting = detectFormatting(tree, projectRoot, packageJsonContent)
  const ci = detectCi(tree)

  const overview = buildOverview({
    repository,
    readmeContent: findReadmeContent(fileContents),
  })

  const hasReadme = importantFiles.some(
    (file) => file.reason === 'Project overview and setup instructions',
  )
  const hasManifest = importantFiles.some(
    (file) => getBasename(file.path) in MANIFEST_FILES,
  )
  const hasTypeScript = technologies.some(
    (technology) => technology.name === 'TypeScript',
  )
  const hasSourceDirectory = importantDirectories.some(
    (directory) => directory.reason === 'Likely primary source directory',
  )

  const health = calculateHealthScore({
    repository,
    hasReadme,
    hasManifest,
    testSupport,
    hasTypeScript,
    linting,
    formatting,
    ci,
    hasSourceDirectory,
  })

  const learningPath = buildLearningPath({
    importantFiles,
    importantDirectories,
  })

  return {
    repository,
    overview,
    technologies,
    structure,
    importantFiles,
    importantDirectories,
    health,
    learningPath,
  }
}

function resolveFileContentForProject(
  fileContents: Record<string, string>,
  importantFiles: RepositoryAnalysis['importantFiles'],
): string | undefined {
  const manifestFile = importantFiles.find(
    (file) => getBasename(file.path) === 'package.json',
  )
  return manifestFile ? fileContents[manifestFile.path] : undefined
}

export function findReadmeContent(
  fileContents: Record<string, string>,
): string | null {
  for (const path in fileContents) {
    if (README_FILENAME_PATTERN.test(getBasename(path))) {
      return fileContents[path]
    }
  }
  return null
}
