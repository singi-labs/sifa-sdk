import { z } from 'zod';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import { orgAliasField, orgDescriptionField, orgNameField } from '../org-profile.js';
import { orgFoundedSchema } from './org-profile.js';

/** Structured physical address (all fields optional). Mirrors sifa-api's
 * `orgAddressSchema`; country is free text, not ISO-gated at this layer. */
const orgAddressSchema = z.object({
  country: z.string().max(255).optional(),
  postalCode: z.string().max(64).optional(),
  region: z.string().max(255).optional(),
  locality: z.string().max(255).optional(),
  street: z.string().max(2048).optional(),
  name: z.string().max(255).optional(),
});

/** A featured link (name + url). The url MUST be http(s) to prevent a
 * `javascript:`/`data:` scheme reaching a stored value. */
const orgLinkSchema = z.object({
  name: z.string().min(1).max(255),
  url: z
    .string()
    .max(2048)
    .refine(
      (u) => {
        try {
          const { protocol } = new URL(u);
          return protocol === 'http:' || protocol === 'https:';
        } catch {
          return false;
        }
      },
      { message: 'Only http(s) URLs are allowed' },
    ),
});

/** A self-declared industry/domain pair (`industry` required token). */
const orgIndustrySchema = z.object({
  industry: z.string().min(1).max(100),
  domain: z.string().max(100).optional(),
});

/**
 * Sifa's own cap on the claim wizard's entity refs. Each ref costs sifa-api a
 * database resolution, so the body is bounded; the route enforces the same
 * number. This is the wizard's output, not a round-trip of another app's record.
 */
export const ORG_CLAIM_ENTITY_REFS_MAX = 20;

/**
 * Body accepted by `POST /api/org/claim` (the org claim wizard finalize).
 *
 * Same body as `claimBodySchema` in sifa-api `src/routes/org-claim.ts`; the
 * array caps there follow this schema (sifa-workspace#833 step 3), with
 * `entityRefs` the one list Sifa caps itself (ORG_CLAIM_ENTITY_REFS_MAX). Holds the
 * editable profile fields plus `entityRefs` (at least one -- a claim without a
 * binding renders but aggregates nothing) and the `authorityAck` checkbox
 * (`literal(true)` -- the logged "I am authorized to represent this org"
 * assertion). `logo`/`createdAt` are NOT part of the claim body (the endpoint
 * sets `createdAt` server-side and the logo is uploaded separately). The
 * self-declared profile fields let the claim wizard seed a company's PDS record
 * from firmographics at claim time.
 */
export const OrgClaimRequestSchema = z.object({
  name: orgNameField,
  description: orgDescriptionField.optional(),
  website: z.string().max(2048).optional(),
  contact: z.string().max(320).optional(),
  entityRefs: z.array(z.string().min(1).max(2048)).min(1).max(ORG_CLAIM_ENTITY_REFS_MAX),
  addresses: z.array(orgAddressSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  companySize: z.string().max(64).optional(),
  companyType: z.string().max(64).optional(),
  links: z.array(orgLinkSchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  industries: z.array(orgIndustrySchema).max(LEXICON_ARRAY_CAPS.default).optional(),
  founded: orgFoundedSchema.optional(),
  aliases: z.array(orgAliasField.min(1)).max(LEXICON_ARRAY_CAPS.default).optional(),
  /**
   * Sole-trader opt-in: keep the claimant's personal profile visible at `/p/`
   * alongside the new company page at `/c/`. Omitted or false presents the
   * account solely as an organization.
   */
  personalProfileVisible: z.boolean().optional(),
  authorityAck: z.literal(true),
});

export type OrgClaimRequestInput = z.infer<typeof OrgClaimRequestSchema>;
