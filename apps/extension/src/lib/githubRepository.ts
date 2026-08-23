export type GithubRepository = {
  owner: string
  repo: string
}

const VALID_OWNER_NAME = /^[a-zA-Z0-9-]+$/
const VALID_REPO_NAME = /^[\w.-]+$/

export function parseGithubRepositoryUrl(
  pageUrl: string,
): GithubRepository | null {
  let parsedUrl: URL

  try {
    parsedUrl = new URL(pageUrl)
  } catch {
    return null
  }

  if (
    parsedUrl.hostname !== 'github.com' &&
    parsedUrl.hostname !== 'www.github.com'
  ) {
    return null
  }

  const pathSegments = parsedUrl.pathname
    .split('/')
    .filter((segment) => segment.length > 0)

  if (pathSegments.length < 2) {
    return null
  }

  const [owner, repo] = pathSegments

  if (!VALID_OWNER_NAME.test(owner) || !VALID_REPO_NAME.test(repo)) {
    return null
  }

  return { owner, repo }
}
