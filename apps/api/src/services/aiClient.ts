import { GoogleGenAI } from '@google/genai'
import { env } from '../config/env.js'
import { HttpError } from '../utils/httpError.js'

const REQUEST_TIMEOUT_MS = 30_000

let client: GoogleGenAI | undefined

function getClient(): GoogleGenAI {
  if (!env.GEMINI_API_KEY) {
    throw new HttpError(503, 'AI overview is not configured on this server')
  }

  if (!client) {
    client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
  }

  return client
}

export async function generateStructuredJson(
  systemInstruction: string,
  prompt: string,
): Promise<string> {
  const ai = getClient()

  let response: Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>
  try {
    response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        abortSignal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    })
  } catch (error) {
    console.error('Gemini request failed:', error)
    throw new HttpError(502, 'Unable to reach the AI provider')
  }

  const text = response.text
  if (!text) {
    throw new HttpError(502, 'AI provider returned an empty response')
  }

  return text
}
