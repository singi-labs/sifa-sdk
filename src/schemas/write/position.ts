import { z } from 'zod';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import {
  entityRefSchema,
  partialDateFieldSchema,
  skillRefSchema,
  toolRefSchema,
  writeLocationSchema,
} from './shared.js';

/**
 * Schema enforced by `POST /profile/positions` on sifa-api.
 *
 * Client-side callers can `.safeParse(...)` this before submitting to catch
 * obvious problems (empty `title`, over-length text) before the network
 * round-trip. If it passes here, the API will accept the write modulo
 * transport / auth failures.
 *
 * `company` is optional to support freelancer / independent employment types
 * where the position has no employer. This matches sifa-api's current
 * behavior in `src/routes/schemas.ts` and the SDK's lexicon schema
 * (`ProfilePositionRecordSchema`) since sifa-sdk #184.
 */
export const PositionWriteSchema = z.object({
  company: z.string().min(1).max(256).nullable().optional(),
  entityRef: entityRefSchema,
  title: z.string().min(1).max(256),
  description: z.string().max(50000).nullable().optional(),
  employmentType: z.string().nullable().optional(),
  // Held-on-behalf-of disclosure for board and advisory roles. Nullable so a client
  // can clear it when a seat stops being a representative one.
  onBehalfOf: z.string().max(256).nullable().optional(),
  onBehalfOfDid: z.string().max(256).nullable().optional(),
  onBehalfOfEntityRef: entityRefSchema.nullable(),
  workplaceType: z.string().nullable().optional(),
  location: writeLocationSchema,
  startedAt: partialDateFieldSchema,
  endedAt: partialDateFieldSchema,
  skills: z.array(skillRefSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  tools: z.array(toolRefSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
});

export type PositionWriteInput = z.infer<typeof PositionWriteSchema>;
