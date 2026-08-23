export const README_FILENAME_PATTERN = /^readme(\.\w+)?$/i

export const MANIFEST_FILES: Record<string, string> = {
  'package.json': 'Project metadata, dependencies, and scripts',
  'requirements.txt': 'Python dependencies',
  'pyproject.toml': 'Python project configuration',
  'go.mod': 'Go module definition',
  'Cargo.toml': 'Rust package definition',
  'composer.json': 'PHP dependencies',
  'pom.xml': 'Java (Maven) project definition',
  'build.gradle': 'Java (Gradle) project definition',
}

export const OTHER_HIGH_PRIORITY_FILES: Record<string, string> = {
  'tsconfig.json': 'TypeScript configuration',
}

export const MEDIUM_PRIORITY_FILES: Record<string, string> = {
  Dockerfile: 'Container build definition',
  'docker-compose.yml': 'Multi-container orchestration',
  'docker-compose.yaml': 'Multi-container orchestration',
  '.env.example': 'Environment variable template',
  '.gitignore': 'Git ignore rules',
}

export const CONFIG_FILE_PATTERNS: Array<{ pattern: RegExp; reason: string }> =
  [
    { pattern: /^vite\.config\./, reason: 'Vite build configuration' },
    { pattern: /^webpack\.config\./, reason: 'Webpack build configuration' },
    { pattern: /^next\.config\./, reason: 'Next.js configuration' },
    { pattern: /^eslint\.config\./, reason: 'ESLint configuration' },
    { pattern: /^\.eslintrc/, reason: 'ESLint configuration' },
    { pattern: /^\.prettierrc/, reason: 'Prettier configuration' },
    { pattern: /^prettier\.config\./, reason: 'Prettier configuration' },
    { pattern: /^jest\.config\./, reason: 'Jest test configuration' },
    { pattern: /^vitest\.config\./, reason: 'Vitest test configuration' },
  ]

export const LINT_CONFIG_PATTERNS = [/^eslint\.config\./, /^\.eslintrc/]
export const FORMAT_CONFIG_PATTERNS = [/^\.prettierrc/, /^prettier\.config\./]
export const TEST_CONFIG_PATTERNS = [/^jest\.config\./, /^vitest\.config\./]

export const CI_WORKFLOW_PATTERN = /^\.github\/workflows\/.+\.ya?ml$/i
export const TEST_FILE_PATTERN = /\.(test|spec)\.[jt]sx?$/i

export const SOURCE_DIRECTORY_NAMES = [
  'src',
  'source',
  'app',
  'pages',
  'components',
  'lib',
  'services',
  'server',
  'backend',
  'frontend',
  'public',
  'pkg',
  'cmd',
]
export const TEST_DIRECTORY_NAMES = ['test', 'tests', '__tests__', 'spec']
export const DOCS_DIRECTORY_NAMES = ['docs', 'documentation']

export const ENTRY_POINT_FILENAMES = [
  'main.tsx',
  'main.ts',
  'main.jsx',
  'main.js',
  'index.tsx',
  'index.ts',
  'index.jsx',
  'index.js',
  'App.tsx',
  'App.ts',
  'App.jsx',
  'App.js',
]

export const FEATURE_FILE_SIGNALS: Array<{ pattern: RegExp; reason: string }> =
  [
    { pattern: /firebase/i, reason: 'Firebase configuration' },
    { pattern: /router|routes/i, reason: 'Routing configuration' },
    { pattern: /store|redux/i, reason: 'State management setup' },
    { pattern: /service|api/i, reason: 'API/service configuration' },
  ]
