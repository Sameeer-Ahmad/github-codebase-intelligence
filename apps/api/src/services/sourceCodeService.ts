import * as githubClient from './githubClient.js'

export async function getSourceFileContents(
  owner: string,
  repo: string,
  branch: string,
  paths: string[],
): Promise<Record<string, string>> {
  const contents: Record<string, string> = {}

  for (const path of paths) {
    const content = await githubClient.getFileContent(owner, repo, branch, path)
    if (content !== null) {
      contents[path] = content
    }
  }

  return contents
}
