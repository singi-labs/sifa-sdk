import { z } from 'zod';

import { didSchema, LEXICON_ARRAY_CAPS } from '../shared.js';

import {
  externalRecordRefSchema,
  isValidPartialDate,
  presentationLinkSchema,
  writeLocationSchema,
} from './shared.js';

/**
 * Schema enforced by the generic-record write endpoint for `id.sifa.profile.presentationDelivery`.
 *
 * Records a specific delivery of a presentation (e.g., at a conference).
 * `presentationRef` optionally points at the parent `id.sifa.profile.presentation`
 * record; `eventRef` optionally links a Sifa event record; `coSpeakers` are
 * DIDs of people who delivered alongside the profile owner.
 */
export const PresentationDeliveryWriteSchema = z.object({
  presentationRef: externalRecordRefSchema.optional(),
  /**
   * The same session as recorded on another person's profile. Distinct from
   * presentationRef above, which points at the talk this session delivered.
   */
  sameAs: externalRecordRefSchema.optional(),
  title: z.string().max(3000).nullable().optional(),
  role: z.string().max(640).nullable().optional(),
  eventName: z.string().max(3000).nullable().optional(),
  // YYYY-MM-DD, or YYYY-MM / YYYY when the exact day is unknown.
  date: z
    .string()
    .refine(isValidPartialDate, 'must be a valid YYYY, YYYY-MM or YYYY-MM-DD date')
    .nullable()
    .optional(),
  location: z.string().max(2560).nullable().optional(),
  // Structured community.lexicon.location.address; `location` above stays as
  // the legacy free-text fallback. writeLocationSchema is already nullable+optional.
  address: writeLocationSchema,
  mode: z.string().max(256).nullable().optional(),
  status: z.string().max(256).nullable().optional(),
  links: z.array(presentationLinkSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  eventRef: externalRecordRefSchema.optional(),
  coSpeakers: z.array(didSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
});

export type PresentationDeliveryWriteInput = z.infer<typeof PresentationDeliveryWriteSchema>;
