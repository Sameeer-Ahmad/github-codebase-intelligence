import { z } from 'zod'

export const aiOverviewSchema = z.object({
  summary: z.object({
    purpose: z.string(),
    primaryTechnologies: z.array(z.string()),
  }),
  architecture: z.object({
    description: z.string(),
    layers: z.array(z.string()),
  }),
  codebaseStructure: z.array(
    z.object({
      path: z.string(),
      explanation: z.string(),
    }),
  ),
  keyFlows: z.array(
    z.object({
      name: z.string(),
      description: z.string(),
      evidence: z.string(),
    }),
  ),
  importantFiles: z.array(
    z.object({
      path: z.string(),
      why: z.string(),
    }),
  ),
  onboarding: z.object({
    startHere: z.string(),
    nextSteps: z.string(),
    keyAreas: z.array(z.string()),
  }),
  technicalObservations: z.array(z.string()),
})

export type AiOverview = z.infer<typeof aiOverviewSchema>
