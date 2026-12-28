import { z } from 'zod';

import { maxGraphemes, uriSchema } from './shared.js';

/**
 * A public artifact proving or showing a piece of work. Mirrors
 * `id.sifa.defs#artifactLink`, shared by involvement, investment, honor and
 * project records. `kind` is an open enum (bare-string knownValues, including
 * `image` and `document` for externally hosted media), so any string is
 * accepted. `.passthrough()` keeps unknown fields a newer client or co-writer
 * may emit.
 *
 * Lives in its own module so record schemas can import it without a cycle:
 * `profile-involvement.ts` imports `projectMemberRefSchema` from
 * `profile-project.ts`, and `profile-project.ts` needs this schema.
 */
export const ArtifactLinkSchema = z
  .object({
    url: uriSchema,
    kind: z.string().optional(),
    label: z.string().refine(maxGraphemes(200)).max(2000).optional(),
  })
  .passthrough();

export type ArtifactLink = z.infer<typeof ArtifactLinkSchema>;
