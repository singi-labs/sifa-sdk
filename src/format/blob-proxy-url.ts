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
