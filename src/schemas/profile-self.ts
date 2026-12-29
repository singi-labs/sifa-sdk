import { z } from 'zod';

import {
  datetimeSchema,
  languageTagSchema,
  LEXICON_ARRAY_CAPS,
  maxGraphemes,
  profileAboutSchema,
  profileDisplayNameSchema,
  profileHeadlineSchema,
  profileHonorificSchema,
  profileNameSchema,
  profilePronounsSchema,
  selfLabelsSchema,
} from './shared.js';

/**
 * Zod schema for `id.sifa.profile.self` records. Singleton (record key `self`).
 *
 * `knownValues` on `openTo` and `preferredWorkplace` are advisory per the
 * lexicon spec -- unknown values are allowed, but documented options live
 * under the `id.sifa.defs#*` namespace.
 */
export const ProfileSelfRecordSchema = z.object({
  displayName: profileDisplayNameSchema.optional(),
  pronouns: profilePronounsSchema.optional(),
  headline: profileHeadlineSchema.optional(),
  about: profileAboutSchema.optional(),
  industry: z.string().refine(maxGraphemes(100)).max(1000).optional(),
  /**
   * Industry/domain pairs (`id.sifa.defs#industryDomain`). Open `knownValues`
   * on both tokens. Replaces the singular `industry`.
   */
  industries: z
    .array(
      z.object({
        industry: z.string(),
        domain: z.string().optional(),
      }),
    )
    .max(LEXICON_ARRAY_CAPS.default)
    .optional(),
  givenName: profileNameSchema.optional(),
  familyName: profileNameSchema.optional(),
  honorificPrefix: profileHonorificSchema.optional(),
  honorificSuffix: profileHonorificSchema.optional(),
  namePronunciation: profileNameSchema.optional(),
  location: z.unknown().optional(),
  openTo: z.array(z.string()).max(10).optional(),
  preferredWorkplace: z.array(z.string()).max(LEXICON_ARRAY_CAPS.preferredWorkplace).optional(),
  langs: z.array(languageTagSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  labels: selfLabelsSchema.optional(),
  discoverable: z.boolean().optional(),
  /** Absent means true. When false, no app activity shows on the profile. */
  showActivity: z.boolean().optional(),
  /** Absent means true. When false, the profile shows the name without honorifics. */
  showHonorifics: z.boolean().optional(),
  /**
   * Where the avatar comes from instead of the avatar blob. Open per the
   * lexicon (`knownValues`); Sifa renders `actor.rpg.sprite`, the user's
   * rpg.actor character.
   */
  avatarSource: z.string().max(128).optional(),
  createdAt: datetimeSchema,
});

export type ProfileSelfRecord = z.infer<typeof ProfileSelfRecordSchema>;
