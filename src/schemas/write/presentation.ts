import { z } from 'zod';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import { BlobRefSchema } from '../blob-ref.js';
import { MediaItemSchema } from '../media.js';
import { externalRecordRefSchema, presentationLinkSchema } from './shared.js';

/**
 * Schema enforced by the generic-record write endpoint for `id.sifa.profile.presentation`.
 *
 * Describes a talk / presentation the user can give. `duration` bounds the
 * runtime; `intendedAudiences` names who it's aimed at; `writeupRef` is an
 * optional at-uri pointer to a companion writeup record.
 */
export const PresentationWriteSchema = z.object({
  title: z.string().min(1).max(3000),
  description: z.string().max(50000).nullable().optional(),
  duration: z
    .object({
      minMinutes: z.number().int().min(1),
      maxMinutes: z.number().int().min(1).optional(),
    })
    .refine((d) => d.maxMinutes === undefined || d.maxMinutes >= d.minMinutes, {
      message: 'maxMinutes must be greater than or equal to minMinutes',
      path: ['maxMinutes'],
    })
    .optional(),
  intendedAudiences: z.array(z.string().max(1000)).max(LEXICON_ARRAY_CAPS.default).optional(),
  links: z.array(presentationLinkSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  /**
   * Slides (PDF) and images in display order (sifa-workspace#832); `coverImage`
   * stays the hero. Items reuse the read schemas, so a save keeps what another
   * app wrote. `null` clears: the API keeps the stored value when omitted.
   */
  media: z.array(MediaItemSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  writeupRef: externalRecordRefSchema.optional(),
  coverImage: BlobRefSchema.nullable().optional(),
});

export type PresentationWriteInput = z.infer<typeof PresentationWriteSchema>;
