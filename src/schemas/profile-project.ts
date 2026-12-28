import { z } from 'zod';

import { mediaArraySchema } from './media.js';
import { ArtifactLinkSchema } from './artifact-link.js';
import {
  datetimeSchema,
  didSchema,
  externalRecordRefSchema,
  LEXICON_ARRAY_CAPS,
  maxGraphemes,
  partialDateSchema,
  selfLabelsSchema,
  skillRefSchema,
  strongRefSchema,
  toolRefSchema,
  uriSchema,
} from './shared.js';

/**
 * A person named as a member of a project. Mirrors `id.sifa.defs#projectMemberRef`.
 *
 * A claim by the record author, not a fact: the named person carries a display
 * name, avatar, and profile link only once they publish a matching
 * `id.sifa.confirmation`. `role` is display only, since a record living in
 * someone else's repository cannot grant write access to anything.
 */
export const projectMemberRefSchema = z.object({
  did: didSchema,
  role: z.string().optional(),
  title: z.string().refine(maxGraphemes(128)).max(1280).optional(),
});

export type ProjectMemberRef = z.infer<typeof projectMemberRefSchema>;

/** Zod schema for `id.sifa.profile.project` records. */
export const ProfileProjectRecordSchema = z.object({
  name: z.string().min(1).refine(maxGraphemes(256)).max(2560),
  // The user's own role on the project (#596), e.g. Maintainer.
  role: z.string().refine(maxGraphemes(256)).max(2560).optional(),
  description: z.string().refine(maxGraphemes(5000)).max(50000).optional(),
  url: uriSchema.optional(),
  /**
   * Public artifacts hosted outside the repository: a repository, a demo, an
   * article, or media on another site (kind `image`, `video` or `document`).
   * Media stored as blobs goes in `media`. No cap (sifa-workspace#833).
   */
  links: z.array(ArtifactLinkSchema).optional(),
  /**
   * Images, videos and documents stored as blobs in the owner's repository, in
   * display order; the first image is the featured image. Items with an
   * unknown `$type` pass through (open union). No cap (sifa-workspace#833).
   */
  media: mediaArraySchema.optional(),
  members: z.array(projectMemberRefSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  /**
   * The canonical `id.sifa.project.self` this personal entry corresponds to.
   * A composition link. For the same project recorded on someone else's
   * profile, see `sameAs`.
   */
  projectRef: strongRefSchema.optional(),
  /**
   * The same project as recorded on another person's profile. Each side stays
   * its own record; this only says the two describe one thing. Resolves by
   * AT-URI, since they will keep editing their copy.
   */
  sameAs: externalRecordRefSchema.optional(),
  position: strongRefSchema.optional(),
  startedAt: partialDateSchema.optional(),
  endedAt: partialDateSchema.optional(),
  /**
   * Event occurrences this project organized or hosted, each a reference to a
   * `community.lexicon.calendar.event`. Entries that do not resolve are ignored.
   */
  events: z
    .array(
      z.object({
        event: externalRecordRefSchema,
        role: z.string().refine(maxGraphemes(64)).max(640).optional(),
      }),
    )
    .max(LEXICON_ARRAY_CAPS.default)
    .optional(),
  skills: z.array(skillRefSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  tools: z.array(toolRefSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  labels: selfLabelsSchema.optional(),
  isPrimary: z.boolean().optional(),
  createdAt: datetimeSchema,
});

export type ProfileProjectRecord = z.infer<typeof ProfileProjectRecordSchema>;
