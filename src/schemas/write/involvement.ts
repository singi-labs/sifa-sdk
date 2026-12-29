import { z } from 'zod';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import { projectMemberWriteSchema } from './project.js';

import {
  artifactLinkSchema,
  entityRefSchema,
  externalRecordRefSchema,
  optionalUrl,
  partialDateFieldSchema,
  skillRefSchema,
  toolRefSchema,
  writeLocationSchema,
} from './shared.js';

/**
 * Schema enforced by the generic-record write endpoint for `id.sifa.profile.involvement`.
 *
 * Represents contribution to an upstream project or community
 * (open-source maintainership, community volunteering, etc.). `upstream` /
 * `upstreamDid` / `upstreamUrl` describe what the user contributed to;
 * `links` collect proof artifacts.
 */
export const InvolvementWriteSchema = z.object({
  kind: z.string().min(1).max(256),
  upstream: z.string().max(2560).nullable().optional(),
  upstreamDid: z
    .string()
    .regex(/^did:[a-z]+:[^\s]+$/, 'must be a DID')
    .nullable()
    .optional(),
  upstreamUrl: optionalUrl(),
  role: z.string().max(2560).nullable().optional(),
  description: z.string().max(50000).nullable().optional(),
  startedAt: partialDateFieldSchema,
  endedAt: partialDateFieldSchema,
  links: z.array(artifactLinkSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  /** Other people who worked on this alongside you. Same shape as project members. */
  collaborators: z.array(projectMemberWriteSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  /** The same involvement as recorded on another person's profile. */
  sameAs: externalRecordRefSchema.optional(),
  entityRef: entityRefSchema,
  location: writeLocationSchema,
  skills: z.array(skillRefSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  tools: z.array(toolRefSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
});

export type InvolvementWriteInput = z.infer<typeof InvolvementWriteSchema>;
