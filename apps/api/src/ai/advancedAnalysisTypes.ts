import { z } from 'zod'

export const advancedAnalysisSchema = z.object({
  architecture: z.object({
    layers: z.array(z.string()),
    relationships: z.string(),
  }),
  dependencies: z.array(
    z.object({
      name: z.string(),
      role: z.string(),
      relationships: z.string(),
    }),
  ),
  applicationFlows: z.array(
    z.object({
      name: z.string(),
      entryPoint: z.string(),
      description: z.string(),
      relevantFiles: z.array(z.string()),
      evidence: z.string(),
    }),
  ),
  changeGuide: z.array(
    z.object({
      area: z.string(),
      files: z.array(
        z.object({
          path: z.string(),
          why: z.string(),
        }),
      ),
      startHere: z.string(),
    }),
  ),
  risks: z.array(
    z.object({
      area: z.string(),
      concern: z.string(),
      evidence: z.string(),
    }),
  ),
})

export type AdvancedAnalysis = z.infer<typeof advancedAnalysisSchema>
