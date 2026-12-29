import { z } from 'zod';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import { artifactLinkSchema, entityRefSchema, partialDateFieldSchema } from './shared.js';

/** Schema enforced by the generic-record write endpoint for `id.sifa.profile.honor`. */
export const HonorWriteSchema = z.object({
  title: z.string().min(1).max(200),
  issuer: z.string().max(256).nullable().optional(),
  entityRef: entityRefSchema,
  description: z.string().max(50000).nullable().optional(),
  awardedAt: partialDateFieldSchema,
  /** `id.sifa.defs#honor*` token. Open set, so other tokens pass. Absent means unspecified. */
  kind: z.string().min(1).max(640).nullable().optional(),
  links: z.array(artifactLinkSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
});

export type HonorWriteInput = z.infer<typeof HonorWriteSchema>;
