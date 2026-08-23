import { env } from '../config/env.js'
import { HttpError } from '../utils/httpError.js'
import type {
  GithubRepositoryResponse,
  GithubTreeResponse,
} from '../types/github.js'

const REQUEST_TIMEOUT_MS = 10_000

async function requestFromGithub<T>(path: string): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${env.GITHUB_API_BASE_URL}${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(env.GITHUB_TOKEN
          ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` }
          : {}),
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new HttpError(502, 'Unable to reach GitHub')
  }

  if (response.status === 404) {
    throw new HttpError(404, 'Repository not found')
  }

  if (
    response.status === 403 &&
    response.headers.get('x-ratelimit-remaining') === '0'
  ) {
    throw new HttpError(
      429,
      'GitHub API rate limit exceeded, please try again later',
    )
  }

  if (!response.ok) {
    throw new HttpError(502, 'GitHub API returned an unexpected error')
  }

  return response.json() as Promise<T>
}

export function getRepository(
  owner: string,
  repo: string,
): Promise<GithubRepositoryResponse> {
  return requestFromGithub(`/repos/${owner}/${repo}`)
}

export function getRepositoryTree(
  owner: string,
  repo: string,
  branch: string,
): Promise<GithubTreeResponse> {
  return requestFromGithub(
    `/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
  )
}

const MAX_FILE_CONTENT_BYTES = 200_000

export async function getFileContent(
  owner: string,
  repo: string,
  branch: string,
  path: string,
): Promise<string | null> {
  let response: Response

  try {
    response = await fetch(
      `${env.GITHUB_RAW_BASE_URL}/${owner}/${repo}/${branch}/${encodeURIComponent(path)}`,
      {
        headers: env.GITHUB_TOKEN
          ? { Authorization: `Bearer ${env.GITHUB_TOKEN}` }
          : {},
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    )
  } catch {
    return null
  }

  if (!response.ok) {
    return null
  }

  const text = await response.text()
  if (Buffer.byteLength(text, 'utf8') > MAX_FILE_CONTENT_BYTES) {
    return null
  }

  return text
}
