import { z } from 'zod'

export const destinationIdSchema = z.number().int().positive().max(2_147_483_647)

export function parseDestinationId(value: string | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null
  const result = destinationIdSchema.safeParse(Number(value))
  return result.success ? result.data : null
}
