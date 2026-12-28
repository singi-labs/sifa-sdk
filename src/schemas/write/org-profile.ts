import { z } from 'zod';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import { orgAliasField, orgDescriptionField, orgNameField } from '../org-profile.js';
import { isValidPartialDate } from './shared.js';

/**
 * Schema enforced by the org-profile write endpoint on sifa-api.
 *
 * Sifa-managed org identity: name + description + contact channel plus
 * `entityRefs` linking the org to portable identifiers (Wikidata / ROR /
 * LEI / sifa.id URI, http(s) enforced elsewhere).
 */
/**
 * Structured physical address (community.lexicon.location.address; all fields
 * optional). Field caps mirror `orgAddressSchema` in sifa-api
 * `src/routes/org-settings.ts` exactly; country is free text (not ISO-gated at
 * this layer).
 */
const orgAddressWriteSchema = z.object({
  country: z.string().max(255).nullable().optional(),
  postalCode: z.string().max(64).nullable().optional(),
  region: z.string().max(255).nullable().optional(),
  locality: z.string().max(255).nullable().optional(),
  street: z.string().max(2048).nullable().optional(),
  name: z.string().max(255).nullable().optional(),
});

/**
 * A featured link (both `name` and `url` required). Mirrors `orgLinkSchema` in
 * sifa-api: the url MUST be http(s) -- DOMPurify does not strip a
 * `javascript:`/`data:` scheme from a bare string, so the scheme is rejected
 * here to prevent stored XSS.
 */
const orgLinkWriteSchema = z.object({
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

/**
 * Self-declared founding date: a year (YYYY), a month (YYYY-MM) or a real date
 * (YYYY-MM-DD). The lexicon only caps `founded` at 10 characters, so this is a
 * request rule for write routes and editors, not part of the ingest gate below.
 */
export const orgFoundedSchema = z.string().max(10).refine(isValidPartialDate, {
  message: 'Must be a year (YYYY), month (YYYY-MM), or date (YYYY-MM-DD)',
});

export const OrgProfileWriteSchema = z.object({
  // The SDK's published write shape for an org profile record. Nothing in
  // sifa-api runs it since the ingest gate moved to the vendored lexicon
  // (sifa-workspace#833); the route bodies have their own request schemas.
  // Array caps follow LEXICON_ARRAY_CAPS so a record another app wrote is not
  // refused for its size; the string caps are Sifa's own request limits.
  name: orgNameField,
  description: orgDescriptionField.nullable().optional(),
  logo: z.unknown().nullable().optional(),
  website: z.string().max(2048).nullable().optional(),
  entityRefs: z.array(z.string().max(2048)).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  contact: z.string().max(320).nullable().optional(),
  // The sifa-web editors stop adding rows at their own, lower limits; those
  // limits never truncate what is already there.
  addresses: z.array(orgAddressWriteSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  companySize: z.string().max(64).nullable().optional(),
  companyType: z.string().max(64).nullable().optional(),
  links: z.array(orgLinkWriteSchema).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  // Self-declared narrative fields; registry facts (LEI, registration number,
  // legal form, ticker) stay internal and are never self-declared.
  industries: z
    .array(
      z.object({
        industry: z.string().max(100),
        domain: z.string().max(100).nullable().optional(),
      }),
    )
    .max(LEXICON_ARRAY_CAPS.default)
    .nullable()
    .optional(),
  founded: z.string().max(10).nullable().optional(),
  aliases: z.array(orgAliasField).max(LEXICON_ARRAY_CAPS.default).nullable().optional(),
  personalProfileVisible: z.boolean().nullable().optional(),
  createdAt: z.string(),
});

export type OrgProfileWriteInput = z.infer<typeof OrgProfileWriteSchema>;
