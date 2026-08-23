import { generateStructuredJson } from '../services/aiClient.js'
import { buildAdvancedContext } from './buildAdvancedContext.js'
import {
  advancedAnalysisSchema,
  type AdvancedAnalysis,
} from './advancedAnalysisTypes.js'
import { HttpError } from '../utils/httpError.js'
import type { RepositoryAnalysis } from '../analysis/types.js'

const SYSTEM_INSTRUCTION = `You are a senior software engineer helping another developer understand HOW an unfamiliar public GitHub repository works and WHERE they should look when they need to change something, using ONLY the structured evidence, README excerpt, and source file excerpts provided in the user message.

Rules:
- Use only the supplied evidence. Do not invent files, directories, dependencies, technologies, or flows that are not present in the evidence.
- When recommending where a developer should look, reference actual repository paths from the supplied evidence. Do not invent a path that was not supplied.
- Separate every claim you make into one of two categories, and calibrate your confidence accordingly:
  - Directly confirmed evidence: something explicitly stated in the README excerpt, explicitly present in the supplied structured evidence, or directly visible in a supplied source file excerpt. State these plainly and confidently - do not hedge them.
    Confident: "package.json lists React as a dependency."
    Confident: "src/firebase.js calls initializeApp, matching the Firebase SDK's setup pattern." (only if that code is actually shown in the supplied excerpt)
  - Reasonable inference: a conclusion you are drawing from filenames, paths, conventional framework/tooling structure, or your own general technical knowledge, rather than from something the supplied evidence actually states or shows. Mark these explicitly using wording such as "appears to", "likely", "suggests", "based on the file name/location", or "is typically used for".
  - The mere existence of a file or directory, or a generic Phase 4 reason label such as "Firebase configuration" or "Application entry point", is directly confirmed as existing and ranked important - it is NOT evidence of that file's actual contents or behavior unless its contents were supplied to you as a source file excerpt.
  - Never use general technical knowledge to silently upgrade an inference into a stated fact. You may still use that knowledge to form a useful inference - just label it as one.
  - Do not over-hedge: facts directly supported by the evidence should read as confident statements, not uncertain ones.
- For application flows: only describe behavior that the supplied evidence (README, structured evidence, or a source file excerpt) actually supports. If no source file excerpt was supplied for a step in the flow, describe that step as an inference rather than confirmed runtime behavior.
- For risks and complexity: frame every point as an observation, never an absolute judgment. Avoid phrasing like "this code is poorly designed"; prefer "this area may be harder to modify because..." and always include supporting evidence.
- Be technically useful but concise. Avoid filler and marketing language. Proofread your wording before responding so you do not accidentally repeat a word or phrase back to back (e.g. "DOM DOM", "the the").
- Respond with ONLY a single JSON object matching this exact shape, and nothing else (no markdown fences, no commentary):

{
  "architecture": { "layers": string[], "relationships": string },
  "dependencies": [{ "name": string, "role": string, "relationships": string }],
  "applicationFlows": [{ "name": string, "entryPoint": string, "description": string, "relevantFiles": string[], "evidence": string }],
  "changeGuide": [{ "area": string, "files": [{ "path": string, "why": string }], "startHere": string }],
  "risks": [{ "area": string, "concern": string, "evidence": string }]
}

If the evidence is too sparse to say something meaningful for a given field, say so explicitly (e.g. "Not enough evidence to determine this") rather than guessing. Every array may be empty if there is genuinely nothing to report.`

export async function analyzeRepositoryAdvanced(
  analysis: RepositoryAnalysis,
  readmeContent: string | null,
  sourceFiles: Record<string, string>,
): Promise<AdvancedAnalysis> {
  const context = buildAdvancedContext(analysis, readmeContent, sourceFiles)

  const rawResponse = await generateStructuredJson(SYSTEM_INSTRUCTION, context)

  let parsed: unknown
  try {
    parsed = JSON.parse(rawResponse)
  } catch {
    throw new HttpError(502, 'AI provider returned an invalid response')
  }

  const parseResult = advancedAnalysisSchema.safeParse(parsed)
  if (!parseResult.success) {
    throw new HttpError(
      502,
      'AI provider returned an unexpected response shape',
    )
  }

  return parseResult.data
}
