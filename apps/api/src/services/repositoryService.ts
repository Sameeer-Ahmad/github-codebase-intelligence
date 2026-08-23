import * as githubClient from './githubClient.js'
import { transformRepository, transformTree } from './repositoryTransformer.js'

export async function getRepositoryWithTree(owner: string, repo: string) {
  const rawRepository = await githubClient.getRepository(owner, repo)
  const repository = transformRepository(rawRepository)

  const rawTree = await githubClient.getRepositoryTree(
    owner,
    repo,
    repository.defaultBranch,
  )
  const tree = transformTree(rawTree)

  return { repository, tree }
}
