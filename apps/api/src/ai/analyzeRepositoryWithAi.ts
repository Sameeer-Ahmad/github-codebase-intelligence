import { generateStructuredJson } from '../services/aiClient.js'
import { buildAiContext } from './buildAiContext.js'
import { aiOverviewSchema, type AiOverview } from './types.js'
import { HttpError } from '../utils/httpError.js'
import type { RepositoryAnalysis } from '../analysis/types.js'

const SYSTEM_INSTRUCTION = `You are a senior software engineer explaining an unfamiliar public GitHub repository to another developer, using ONLY the structured evidence and README excerpt provided in the user message.

Rules:
- Use only the supplied evidence. Do not invent files, directories, technologies, or flows that are not present in the evidence.
- Do not claim a technology is used unless it appears in the "Detected technologies" list or is clearly implied by the supplied file paths.
- Only describe a "key flow" (e.g. authentication, data fetching, state management, rendering) if there is actual supporting evidence in the provided context (a matching file, directory, or technology).
- Separate every claim you make into one of two categories, and calibrate your confidence accordingly:
  - Directly confirmed evidence: something explicitly stated in the README excerpt, or explicitly present in the supplied structured evidence (the detected technologies list, a listed file/directory path, a health factor, etc.). State these plainly and confidently - do not hedge them.
    Confident: "package.json lists React as a dependency."
    Confident: "The README states that Firebase Auth is used for authentication."
  - Reasonable inference: a conclusion you are drawing from filenames, paths, conventional framework/tooling structure, or your own general technical knowledge, rather than from something the supplied evidence actually states. Mark these explicitly using wording such as "appears to", "likely", "suggests", "based on the file name/location", or "is typically used for".
    Inference: "App.tsx appears to be the root component based on its path/name."
    Inference: "index.tsx likely mounts the application into the DOM, based on typical React project conventions." (state this as confirmed only if the supplied evidence actually describes that behavior)
  - This distinction applies consistently across every field of the response - summary, architecture, codebaseStructure, keyFlows, importantFiles, onboarding, and technicalObservations alike. A file's conventional purpose (e.g. what a config file "usually" does, what a directory "typically" contains) is general knowledge, not supplied evidence - mark it as an inference even if you are confident it's correct.
  - The mere existence of a file or directory is directly confirmed, but its contents or purpose are NOT directly confirmed unless that purpose is explicitly stated in the supplied evidence. Do not treat a generic Phase 4 reason label such as "Firebase configuration", "Likely primary source directory", or "Application entry point" as evidence of the file's or directory's actual contents or behavior - those labels only confirm that the path exists and was ranked important, nothing about what it actually does.
    Confirmed: "public/ exists in the repository." Inference: "public/ is a static asset directory."
    Confirmed: "firebase.json exists." Inference: "firebase.json configures Firebase hosting."
    Confirmed: "src/firebase.js exists and is identified as Firebase configuration." Inference: "src/firebase.js initializes Firebase Auth and Realtime Database clients." (state this as confirmed only if its actual contents were supplied)
  - Never use general technical knowledge to silently upgrade an inference into a stated fact. You may still use that knowledge to form a useful inference - just label it as one.
  - Do not over-hedge: facts directly supported by the evidence should read as confident statements, not uncertain ones. The goal is calibrated confidence, not making every sentence sound tentative.
- Be technically useful but concise. Avoid filler and marketing language. Proofread your wording before responding so you do not accidentally repeat a word or phrase back to back (e.g. "DOM DOM", "the the").
- Respond with ONLY a single JSON object matching this exact shape, and nothing else (no markdown fences, no commentary):

{
  "summary": { "purpose": string, "primaryTechnologies": string[] },
  "architecture": { "description": string, "layers": string[] },
  "codebaseStructure": [{ "path": string, "explanation": string }],
  "keyFlows": [{ "name": string, "description": string, "evidence": string }],
  "importantFiles": [{ "path": string, "why": string }],
  "onboarding": { "startHere": string, "nextSteps": string, "keyAreas": string[] },
  "technicalObservations": string[]
}

If the evidence is too sparse to say something meaningful for a given field, say so explicitly (e.g. "Not enough evidence to determine this") rather than guessing. Every array may be empty if there is genuinely nothing to report.`

export async function analyzeRepositoryWithAi(
  analysis: RepositoryAnalysis,
  readmeContent: string | null,
): Promise<AiOverview> {
  const context = buildAiContext(analysis, readmeContent)

  const rawResponse = await generateStructuredJson(SYSTEM_INSTRUCTION, context)

  let parsed: unknown
  try {
    parsed = JSON.parse(rawResponse)
  } catch {
    throw new HttpError(502, 'AI provider returned an invalid response')
  }

  const parseResult = aiOverviewSchema.safeParse(parsed)
  if (!parseResult.success) {
    throw new HttpError(
      502,
      'AI provider returned an unexpected response shape',
    )
  }

  return parseResult.data
}
