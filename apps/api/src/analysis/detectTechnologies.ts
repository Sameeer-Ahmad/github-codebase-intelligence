import type { RepositoryTree } from '../types/repository.js'
import type { Technology } from './types.js'
import {
  getBasename,
  getDirectChildren,
  getEntriesUnder,
  parseJsonSafely,
} from './pathUtils.js'

const PACKAGE_JSON_SIGNALS: Array<{
  dependency: string
  name: string
  category: Technology['category']
}> = [
  { dependency: 'react', name: 'React', category: 'framework' },
  { dependency: 'react-dom', name: 'React', category: 'framework' },
  { dependency: 'next', name: 'Next.js', category: 'framework' },
  { dependency: 'vue', name: 'Vue', category: 'framework' },
  { dependency: '@angular/core', name: 'Angular', category: 'framework' },
  { dependency: 'express', name: 'Express', category: 'framework' },
  { dependency: 'typescript', name: 'TypeScript', category: 'language' },
  { dependency: 'vite', name: 'Vite', category: 'tool' },
  { dependency: 'webpack', name: 'Webpack', category: 'tool' },
  { dependency: 'jest', name: 'Jest', category: 'tool' },
  { dependency: 'vitest', name: 'Vitest', category: 'tool' },
  { dependency: 'eslint', name: 'ESLint', category: 'tool' },
  { dependency: 'redux', name: 'Redux', category: 'library' },
  { dependency: 'react-redux', name: 'Redux', category: 'library' },
  { dependency: 'firebase', name: 'Firebase', category: 'tool' },
  { dependency: '@chakra-ui/react', name: 'Chakra UI', category: 'library' },
]

export function detectTechnologies(input: {
  primaryLanguage: string | null
  tree: RepositoryTree
  projectRoot: string
  fileContents: Record<string, string>
}): Technology[] {
  const technologies: Technology[] = []
  const detectedNames = new Set<string>()

  function addTechnology(
    name: string,
    category: Technology['category'],
    evidence: string,
  ) {
    if (detectedNames.has(name)) {
      return
    }
    detectedNames.add(name)
    technologies.push({ name, category, evidence })
  }

  if (input.primaryLanguage) {
    addTechnology(input.primaryLanguage, 'language', 'GitHub primary language')
  }

  const directChildren = getDirectChildren(input.tree, input.projectRoot)
  const fileNames = new Set(
    directChildren
      .filter((entry) => entry.type === 'file')
      .map((entry) => getBasename(entry.path)),
  )

  if (fileNames.has('tsconfig.json')) {
    addTechnology('TypeScript', 'language', 'tsconfig.json present')
  }

  const tsFile = getEntriesUnder(input.tree, input.projectRoot).find(
    (entry) => entry.type === 'file' && /\.tsx?$/.test(entry.path),
  )
  if (tsFile) {
    addTechnology('TypeScript', 'language', `${tsFile.path} present`)
  }

  if (fileNames.has('package.json')) {
    addTechnology('Node.js', 'runtime', 'package.json present')
    const packageJsonPath = findChildPath(directChildren, 'package.json')
    detectFromPackageJson(
      packageJsonPath ? input.fileContents[packageJsonPath] : undefined,
      packageJsonPath,
      addTechnology,
    )
  }

  if (fileNames.has('requirements.txt') || fileNames.has('pyproject.toml')) {
    addTechnology(
      'Python',
      'language',
      'requirements.txt or pyproject.toml present',
    )
    const requirementsPath = findChildPath(directChildren, 'requirements.txt')
    const pyprojectPath = findChildPath(directChildren, 'pyproject.toml')
    const manifestContent =
      (requirementsPath && input.fileContents[requirementsPath]) ??
      (pyprojectPath && input.fileContents[pyprojectPath]) ??
      ''
    detectPythonFrameworks(manifestContent, addTechnology)
  }

  if (fileNames.has('go.mod')) {
    addTechnology('Go', 'language', 'go.mod present')
  }

  if (fileNames.has('Cargo.toml')) {
    addTechnology('Rust', 'language', 'Cargo.toml present')
  }

  if (fileNames.has('composer.json')) {
    addTechnology('PHP', 'language', 'composer.json present')
    const composerPath = findChildPath(directChildren, 'composer.json')
    const composerContent =
      (composerPath && input.fileContents[composerPath]) ?? ''
    if (composerContent.toLowerCase().includes('laravel/framework')) {
      addTechnology(
        'Laravel',
        'framework',
        'composer.json references laravel/framework',
      )
    }
  }

  if (fileNames.has('pom.xml') || fileNames.has('build.gradle')) {
    addTechnology('Java', 'language', 'pom.xml or build.gradle present')
    const pomPath = findChildPath(directChildren, 'pom.xml')
    const gradlePath = findChildPath(directChildren, 'build.gradle')
    const buildManifestContent =
      (pomPath && input.fileContents[pomPath]) ??
      (gradlePath && input.fileContents[gradlePath]) ??
      ''
    if (buildManifestContent.toLowerCase().includes('spring')) {
      addTechnology('Spring', 'framework', 'build manifest references Spring')
    }
  }

  return technologies
}

function findChildPath(
  directChildren: ReturnType<typeof getDirectChildren>,
  filename: string,
): string | undefined {
  return directChildren.find(
    (entry) => entry.type === 'file' && getBasename(entry.path) === filename,
  )?.path
}

function detectFromPackageJson(
  content: string | undefined,
  packageJsonPath: string | undefined,
  addTechnology: (
    name: string,
    category: Technology['category'],
    evidence: string,
  ) => void,
) {
  const packageJson = parseJsonSafely(content)
  if (!packageJson) {
    return
  }

  const dependencies = {
    ...(packageJson.dependencies as Record<string, string> | undefined),
    ...(packageJson.devDependencies as Record<string, string> | undefined),
  }

  for (const signal of PACKAGE_JSON_SIGNALS) {
    if (dependencies[signal.dependency]) {
      addTechnology(
        signal.name,
        signal.category,
        `${packageJsonPath} dependency: ${signal.dependency}`,
      )
    }
  }
}

function detectPythonFrameworks(
  manifestContent: string,
  addTechnology: (
    name: string,
    category: Technology['category'],
    evidence: string,
  ) => void,
) {
  const lowerContent = manifestContent.toLowerCase()

  if (lowerContent.includes('django')) {
    addTechnology('Django', 'framework', 'Python manifest references Django')
  }
  if (lowerContent.includes('fastapi')) {
    addTechnology('FastAPI', 'framework', 'Python manifest references FastAPI')
  }
  if (lowerContent.includes('flask')) {
    addTechnology('Flask', 'framework', 'Python manifest references Flask')
  }
}
