import { normaliseBaseUrl } from '../jsonld/url.js';

/**
 * Variants the sifa-api blob proxy (`GET /api/blob/:did/:cid?v=`) accepts.
 * This file owns the URL contract: the variant names and what each one is
 * for. How a variant is produced (sizes, formats, caps, headers) is the
 * sifa-api route's contract and is documented there.
 */
export const BLOB_PROXY_VARIANTS = ['thumb', 'avatar', 'large', 'video', 'document'] as const;

export type BlobProxyVariant = (typeof BLOB_PROXY_VARIANTS)[number];

/** What a variant serves: a re-encoded image rendition, a video stream, or an inline document. */
export type BlobProxyVariantKind = 'image' | 'video' | 'document';

/**
 * The kind of output each variant serves. Exhaustive over `BlobProxyVariant`,
 * so a consumer that keys its own tables on it (`satisfies Record<BlobProxyVariant, ...>`)
 * fails to compile when a variant is added here and not handled there.
 *
 * - `thumb`, `avatar`, `large`: image renditions (small, square, and large).
 * - `video`: the blob as a video stream for a native player.
 * - `document`: the blob as an inline document (PDF).
 */
export const BLOB_PROXY_VARIANT_KINDS = {
  thumb: 'image',
  avatar: 'image',
  large: 'image',
  video: 'video',
  document: 'document',
} as const satisfies Record<BlobProxyVariant, BlobProxyVariantKind>;

/**
 * URL of the sifa-api blob proxy for a blob owned by `did`. The proxy fetches
 * the blob from the owner's PDS, processes it per variant and caches it. Use
 * it for blobs the Bluesky image CDN refuses, such as very large originals,
 * and for every media item on project and talk records
 * (singi-labs/sifa-workspace#832).
 */
export function blobProxyUrl(
  baseUrl: string,
  did: string,
  cid: string,
  variant: BlobProxyVariant,
): string {
  return `${normaliseBaseUrl(baseUrl)}/api/blob/${encodeURIComponent(did)}/${encodeURIComponent(cid)}?v=${variant}`;
}

const VARIANT_SET: ReadonlySet<string> = new Set(BLOB_PROXY_VARIANTS);

/**
 * The inverse of {@link blobProxyUrl}: the account, blob CID and variant a
 * proxy URL points at, or `null` when the URL is not a blob proxy URL. Lets an
 * editor turn a served media item back into the record's blob reference
 * without a second fetch (singi-labs/sifa-workspace#832).
 */
export function parseBlobProxyUrl(
  url: string,
): { did: string; cid: string; variant: BlobProxyVariant } | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const match = /\/api\/blob\/([^/]+)\/([^/]+)$/.exec(parsed.pathname);
  const variant = parsed.searchParams.get('v');
  if (!match || variant === null || !VARIANT_SET.has(variant)) return null;
  try {
    return {
      did: decodeURIComponent(match[1] as string),
      cid: decodeURIComponent(match[2] as string),
      variant: variant as BlobProxyVariant,
    };
  } catch {
    return null;
  }
}
