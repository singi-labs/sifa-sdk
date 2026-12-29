import { z } from 'zod';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import { normalizeDoi } from '../../format/doi.js';
import { optionalUrl, partialDateFieldSchema } from './shared.js';

/**
 * A co-author named on the publication.
 *
 * Name-first, unlike a project member, and that is the lexicon's shape rather
 * than an inconsistency: a paper has co-authors whether or not they are on
 * atproto. A name alone is a complete entry that renders as written and claims
 * nothing about any account.
 *
 * `did` is the optional extra that turns the entry into a claim. The named
 * person renders as a bare name until they publish an `id.sifa.confirmation`,
 * and confirming never puts this record on their profile.
 */
export const publicationAuthorWriteSchema = z.object({
  name: z.string().min(1).max(100),
  did: z
    .string()
    .regex(/^did:[a-z]+:[^\s]+$/, 'must be a DID')
    .optional(),
});

/**
 * A typed link to another version of the work (#590). A DOI identifier (the
 * default type) is stored bare, like the record's own `doi`, so it matches.
 */
export const relatedIdentifierWriteSchema = z
  .object({
    identifier: z.string().min(1).max(2048),
    identifierType: z.enum(['DOI', 'AT-URI', 'URL']).optional(),
    relationType: z.string().min(1).max(64),
  })
  .transform((rel) =>
    !rel.identifierType || rel.identifierType === 'DOI'
      ? { ...rel, identifier: normalizeDoi(rel.identifier) }
      : rel,
  );

/** Schema enforced by the generic-record write endpoint for `id.sifa.profile.publication`. */
export const PublicationWriteSchema = z.object({
  title: z.string().min(1).max(200),
  subtitle: z.string().max(2000).nullable().optional(),
  publisher: z.string().max(256).nullable().optional(),
  url: optionalUrl(),
  description: z.string().max(50000).nullable().optional(),
  publishedAt: partialDateFieldSchema,
  // Absent here until now, so the write route stripped every co-author before
  // it reached the PDS: the lexicon field, the indexer, the claim flattening
  // and the editor all existed, and nothing joined them. An object schema
  // drops unknown keys silently, so the editor reported success and wrote
  // nothing.
  authors: z.array(publicationAuthorWriteSchema).max(LEXICON_ARRAY_CAPS.authors).optional(),
  relatedIdentifiers: z
    .array(relatedIdentifierWriteSchema)
    .max(LEXICON_ARRAY_CAPS.default)
    .optional(),
  doi: z
    .string()
    .max(256)
    .nullable()
    .optional()
    .transform((val) => (val ? normalizeDoi(val) : val)),
  // Open set. The known values are ORCID's work types (PUBLICATION_TYPE_OPTIONS),
  // and a value outside them is kept as written: a publication that reached Sifa
  // from Standard.site, RSS, or by hand need not fit ORCID's list.
  type: z.string().max(64).nullable().optional(),
});

export type PublicationWriteInput = z.infer<typeof PublicationWriteSchema>;
