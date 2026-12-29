import { z } from 'zod';

/**
 * Grapheme-aware refinement matching the AT Protocol lexicon `maxGraphemes`
 * constraint. JS strings are sequences of UTF-16 code units, but lexicon
 * `maxGraphemes` counts user-perceived characters (grapheme clusters), so
 * emoji sequences, regional indicators, ZWJ joins, and combining marks all
 * count as one unit each. We use `Intl.Segmenter` to enforce this correctly.
 */
export function maxGraphemes(max: number) {
  const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  return (value: string): boolean => {
    let count = 0;
    for (const _ of segmenter.segment(value)) {
      count++;
      if (count > max) return false;
    }
    return true;
  };
}

/**
 * Byte-length refinement matching the AT Protocol lexicon string `maxLength`
 * constraint, which counts UTF-8 bytes (not UTF-16 code units). Uses
 * `TextEncoder` rather than `Buffer` so it also runs in browsers.
 */
export function maxBytes(max: number) {
  const encoder = new TextEncoder();
  return (value: string): boolean => {
    // UTF-8 uses at most 3 bytes per UTF-16 unit, so short strings cannot exceed `max`.
    if (value.length * 3 <= max) return true;
    return encoder.encode(value).length <= max;
  };
}

/**
 * A string capped by a lexicon `maxGraphemes` (user-perceived characters) and
 * `maxLength` (UTF-8 bytes) pair. The grapheme check aborts first, so an
 * over-long value reports only the character error.
 */
export function lexiconString(graphemes: number, bytes: number) {
  return z
    .string()
    .refine(maxGraphemes(graphemes), {
      message: `Must be at most ${graphemes} characters`,
      abort: true,
    })
    .refine(maxBytes(bytes), {
      message:
        'This text is too long. Emoji and some scripts take more space, so shorten it a little.',
    });
}

/**
 * Lexicon limits for the `id.sifa.profile.self` text fields: `graphemes` is the
 * `maxGraphemes` cap (user-perceived characters), `bytes` the `maxLength` cap
 * (UTF-8 bytes). The field schemas below are built from these numbers, so
 * forms can show counters and caps without duplicating them.
 */
export const PROFILE_TEXT_LIMITS = {
  displayName: { graphemes: 64, bytes: 640 },
  givenName: { graphemes: 64, bytes: 640 },
  familyName: { graphemes: 64, bytes: 640 },
  honorificPrefix: { graphemes: 64, bytes: 640 },
  honorificSuffix: { graphemes: 64, bytes: 640 },
  namePronunciation: { graphemes: 64, bytes: 640 },
  pronouns: { graphemes: 20, bytes: 200 },
  headline: { graphemes: 220, bytes: 2200 },
  about: { graphemes: 5000, bytes: 50000 },
} as const;

/**
 * Array caps shared by the read schemas and the write schemas. Lexicons
 * constrain meaning, not amounts (singi-labs/sifa-workspace#833): a reader
 * accepts these counts and truncates for display, and a write accepts them so
 * a record another app wrote is never refused for its size. sifa-lexicons
 * 0.15.17 carries the same numbers. Sifa's editors limit adding items; that
 * limit never applies to what an existing record already holds.
 */
export const LEXICON_ARRAY_CAPS = {
  /** Links, members, skills, tools and every other open list. */
  default: 500,
  /**
   * Publication authors. A heuristic, not a size bound: the largest known
   * author list is 5,154 (ATLAS and CMS, 2015), and 6,000 of them fit the
   * one-block record limit of about 1 MiB at realistic name lengths. The PDS
   * enforces the byte size.
   */
  authors: 6_000,
  /** `self.preferredWorkplace`: one entry per known workplace value. */
  preferredWorkplace: 6,
} as const;

function profileText(limit: { readonly graphemes: number; readonly bytes: number }) {
  return lexiconString(limit.graphemes, limit.bytes);
}

/**
 * Field schemas for `id.sifa.profile.self`, shared by the record schema and the
 * write schemas so the lexicon limits live in one place.
 */
export const profileDisplayNameSchema = profileText(PROFILE_TEXT_LIMITS.displayName);
export const profileNameSchema = profileText(PROFILE_TEXT_LIMITS.givenName);
/** Title before or post-nominal letters after the name (Dr., PhD, OBE). */
export const profileHonorificSchema = profileText(PROFILE_TEXT_LIMITS.honorificPrefix);
export const profilePronounsSchema = profileText(PROFILE_TEXT_LIMITS.pronouns);
export const profileHeadlineSchema = profileText(PROFILE_TEXT_LIMITS.headline);
export const profileAboutSchema = profileText(PROFILE_TEXT_LIMITS.about);

/** Decentralized identifier, AT Protocol `format: did`. */
export const didSchema = z.string().regex(/^did:[a-z]+:[a-zA-Z0-9._:%-]+$/, 'Invalid DID');

/** RFC 3339 datetime with timezone offset, AT Protocol `format: datetime`. */
export const datetimeSchema = z.string().datetime({ offset: true });

/**
 * Freeform calendar date for user-facing profile dates (start/end, issued,
 * completed, awarded, published, etc.). Accepts a bare year, year-month,
 * year-month-day, or a full datetime (so a legacy record's RFC-3339 date maps
 * through on backfill without loss). NOT strict `datetime` -- users typically
 * remember only month/year, and LinkedIn-importer writes carry partial dates,
 * so the lexicons document these as freeform `YYYY-MM` / `YYYY-MM-DD`. Record
 * metadata like `createdAt` stays on `datetimeSchema`.
 */
export const partialDateSchema = z
  .string()
  .regex(/^\d{4}(-\d{2}(-\d{2}(T.+)?)?)?$/, 'Expected YYYY, YYYY-MM, YYYY-MM-DD, or a datetime');

/** Generic AT-URI, AT Protocol `format: at-uri`. */
export const atUriSchema = z.string().regex(/^at:\/\/[^\s]+$/, 'Invalid AT-URI');

/** Content identifier, AT Protocol `format: cid`. Loose validation -- accepts CIDv0 and CIDv1. */
export const cidSchema = z
  .string()
  .regex(/^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[A-Za-z0-9+/=]+)$/, 'Invalid CID');

/** BCP 47 language tag, AT Protocol `format: language`. */
export const languageTagSchema = z
  .string()
  .regex(/^[a-zA-Z]{1,8}(-[a-zA-Z0-9]{1,8})*$/, 'Invalid BCP 47 language tag');

/** Generic URI, AT Protocol `format: uri`. */
export const uriSchema = z.string().url();

/**
 * StrongRef shape from `com.atproto.repo.strongRef` -- pins a record by both
 * AT-URI (identity) and CID (version).
 */
export const strongRefSchema = z.object({
  uri: atUriSchema,
  cid: cidSchema,
});

/**
 * Reference to an `id.sifa.profile.skill` record by AT-URI. Mirrors
 * `id.sifa.defs#skillRef`, which carries no CID at all: skills are mutable
 * records in the same user's repo, so the reference resolves live and tracks
 * edits to the target.
 */
export const skillRefSchema = z.object({
  uri: atUriSchema,
});

/**
 * Reference to one of the owner's tool item records by AT-URI. Mirrors
 * `id.sifa.defs#toolRef`: no CID, since tool items are mutable records in the
 * same repo.
 */
export const toolRefSchema = z.object({
  uri: atUriSchema,
});

/**
 * Reference to a record by AT-URI, with an optional CID. Mirrors
 * `id.sifa.defs#externalRecordRef`. Unlike a strongRef the CID is optional:
 * consumers resolve the AT-URI live so the reference tracks edits to the
 * target, and the CID is a best-effort integrity hint only.
 */
export const externalRecordRefSchema = z.object({
  uri: atUriSchema,
  cid: cidSchema.optional(),
});

/**
 * Shared reference to an organization or person named by a record. Mirrors
 * `id.sifa.defs#agentRef`. `name` is a point-in-time snapshot label captured
 * when the record was saved; `did` and `entityRef` are the durable identity and
 * should be resolved live. `name` is required so an empty object cannot validate
 * as a no-op. `.passthrough()` (not `.strict()`): external apps may emit fields a
 * newer schema will define, and dropping them on a round-trip would silently
 * lose data.
 */
export const agentRefSchema = z
  .object({
    name: z.string().min(1).refine(maxGraphemes(256)).max(2560),
    did: didSchema.optional(),
    entityRef: uriSchema.optional(),
  })
  .passthrough();

export type AgentRef = z.infer<typeof agentRefSchema>;

/**
 * Self-labels shape from `com.atproto.label.defs#selfLabels`. Modelled
 * permissively because clients rarely construct this directly; the AppView
 * handles label validation.
 */
export const selfLabelsSchema = z.object({
  $type: z.literal('com.atproto.label.defs#selfLabels').optional(),
  values: z.array(z.object({ val: z.string() })),
});
