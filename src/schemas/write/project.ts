import { z } from 'zod';

import { MediaItemSchema } from '../media.js';
import { LEXICON_ARRAY_CAPS, skillRefSchema } from '../shared.js';

import {
  artifactLinkSchema,
  externalRecordRefSchema,
  optionalUrl,
  partialDateFieldSchema,
  toolRefSchema,
} from './shared.js';

/**
 * A person named as a member of the project. Naming someone is a claim: they
 * render as a bare handle until they publish an `id.sifa.confirmation`, and
 * confirming never puts this record on their profile. `role` is display only.
 */
export const projectMemberWriteSchema = z.object({
  did: z.string().regex(/^did:[a-z]+:[^\s]+$/, 'must be a DID'),
  role: z.string().max(256).nullable().optional(),
  title: z.string().max(1280).nullable().optional(),
});

/**
 * One calendar event the project organized or hosted (lexicon `#projectEvent`).
 * `role` is the user's role at this occurrence when it differs from the
 * project's role.
 */
export const projectEventWriteSchema = z.object({
  event: externalRecordRefSchema,
  role: z.string().max(640).optional(),
});

/** Schema enforced by the generic-record write endpoint for `id.sifa.profile.project`. */
export const ProjectWriteSchema = z.object({
  name: z.string().min(1).max(256),
  /** The user's own role on the project (#596), e.g. Maintainer. */
  role: z.string().max(256).nullable().optional(),
  description: z.string().max(50000).nullable().optional(),
  url: optionalUrl(),
  members: z.array(projectMemberWriteSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  /** The canonical project.self this entry corresponds to. Composition, not peer sameness. */
  projectRef: externalRecordRefSchema.optional(),
  /** The same project as recorded on another person's profile. */
  sameAs: externalRecordRefSchema.optional(),
  /** Calendar events this project organized or hosted. An empty list clears them. */
  events: z.array(projectEventWriteSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  startedAt: partialDateFieldSchema,
  endedAt: partialDateFieldSchema,
  skills: z.array(skillRefSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  tools: z.array(toolRefSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  /**
   * Uploaded media in display order; the first image is featured
   * (sifa-workspace#832). Items reuse the read schemas, so every item another
   * app wrote survives a Sifa save, unknown `$type` included. Sifa's editor
   * limits how many a person adds; this cap is the lexicon-side safety bound.
   * `null` clears: the API keeps the stored value when the field is omitted.
   */
  media: z.array(MediaItemSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  /** Externally hosted artifacts (`id.sifa.defs#artifactLink`). `null` clears. */
  links: z.array(artifactLinkSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
});

export type ProjectWriteInput = z.infer<typeof ProjectWriteSchema>;
