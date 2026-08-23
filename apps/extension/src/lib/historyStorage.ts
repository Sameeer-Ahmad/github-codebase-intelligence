import type { AdvancedAnalysis, AiOverview } from './apiClient'

export type HistoryEntry = {
  owner: string
  repo: string
  generatedAt: string
  aiOverview: AiOverview | null
  advancedAnalysis: AdvancedAnalysis | null
}

const STORAGE_KEY = 'repositoryHistory'
const MAX_HISTORY_ENTRIES = 20

type HistoryStore = Record<string, HistoryEntry>

function repositoryKey(owner: string, repo: string): string {
  return `${owner}/${repo}`
}

async function readStore(): Promise<HistoryStore> {
  const rawStorage = await chrome.storage.local.get(STORAGE_KEY)
  const stored = rawStorage[STORAGE_KEY]
  return stored && typeof stored === 'object' ? (stored as HistoryStore) : {}
}

async function writeStore(store: HistoryStore): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_KEY]: store })
}

export async function listHistoryEntries(): Promise<HistoryEntry[]> {
  const store = await readStore()
  return Object.values(store).sort((a, b) =>
    b.generatedAt.localeCompare(a.generatedAt),
  )
}

export async function getHistoryEntry(
  owner: string,
  repo: string,
): Promise<HistoryEntry | null> {
  const store = await readStore()
  return store[repositoryKey(owner, repo)] ?? null
}

export async function removeHistoryEntry(
  owner: string,
  repo: string,
): Promise<void> {
  const store = await readStore()
  delete store[repositoryKey(owner, repo)]
  await writeStore(store)
}

export async function saveHistoryResult(
  owner: string,
  repo: string,
  update: { aiOverview?: AiOverview; advancedAnalysis?: AdvancedAnalysis },
): Promise<void> {
  const store = await readStore()
  const key = repositoryKey(owner, repo)
  const existing = store[key]

  store[key] = {
    owner,
    repo,
    generatedAt: new Date().toISOString(),
    aiOverview: update.aiOverview ?? existing?.aiOverview ?? null,
    advancedAnalysis:
      update.advancedAnalysis ?? existing?.advancedAnalysis ?? null,
  }

  evictOldestEntriesOverLimit(store)
  await writeStore(store)
}

function evictOldestEntriesOverLimit(store: HistoryStore): void {
  const entries = Object.entries(store)
  const numberOverLimit = entries.length - MAX_HISTORY_ENTRIES
  if (numberOverLimit <= 0) {
    return
  }

  entries.sort((a, b) => a[1].generatedAt.localeCompare(b[1].generatedAt))
  for (let i = 0; i < numberOverLimit; i++) {
    delete store[entries[i][0]]
  }
}
