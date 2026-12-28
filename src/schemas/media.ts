import { z } from 'zod';

import { BlobRefSchema } from './blob-ref.js';
import { lexiconString } from './shared.js';

/**
 * Aspect ratio of a piece of media as width:height. Mirrors
 * `id.sifa.defs#aspectRatio`, the same shape as `app.bsky.embed.defs#aspectRatio`,
 * so layout code written for Bluesky embeds works unchanged.
 */
export const AspectRatioSchema = z
  .object({
    width: z.number().int().min(1),
    height: z.number().int().min(1),
  })
  .passthrough();

export type AspectRatio = z.infer<typeof AspectRatioSchema>;

/**
 * Text alternative for a media item. Required and non-empty: screen readers and
 * text-only consumers show it in place of the media.
 */
const mediaAltSchema = lexiconString(2000, 20000).min(1, 'Alt text is required');

/** Visible text shown with a media item, such as a title or a year. */
const mediaCaptionSchema = lexiconString(500, 5000);

export const MEDIA_IMAGE_TYPE = 'id.sifa.defs#mediaImage';
export const MEDIA_VIDEO_TYPE = 'id.sifa.defs#mediaVideo';
export const MEDIA_DOCUMENT_TYPE = 'id.sifa.defs#mediaDocument';

/** The `$type` values of the media union members Sifa defines. */
export const MEDIA_ITEM_TYPES = [MEDIA_IMAGE_TYPE, MEDIA_VIDEO_TYPE, MEDIA_DOCUMENT_TYPE] as const;

export type MediaItemType = (typeof MEDIA_ITEM_TYPES)[number];

/**
 * An image stored as a blob in the record owner's repository. Mirrors
 * `id.sifa.defs#mediaImage`. The lexicon sets no size cap; the blob ref carries
 * `size` and `mimeType`, and `accept` (`image/*`) is not enforced by the
 * validator, so consumers read `mimeType` before rendering. `.passthrough()`
 * keeps fields a newer client or co-writer adds.
 */
export const MediaImageSchema = z
  .object({
    $type: z.literal(MEDIA_IMAGE_TYPE),
    image: BlobRefSchema,
    alt: mediaAltSchema,
    caption: mediaCaptionSchema.optional(),
    aspectRatio: AspectRatioSchema.optional(),
  })
  .passthrough();

export type MediaImage = z.infer<typeof MediaImageSchema>;

/** A video stored as a blob. Mirrors `id.sifa.defs#mediaVideo`. */
export const MediaVideoSchema = z
  .object({
    $type: z.literal(MEDIA_VIDEO_TYPE),
    video: BlobRefSchema,
    alt: mediaAltSchema,
    caption: mediaCaptionSchema.optional(),
  })
  .passthrough();

export type MediaVideo = z.infer<typeof MediaVideoSchema>;

/** A PDF document stored as a blob, such as slides. Mirrors `id.sifa.defs#mediaDocument`. */
export const MediaDocumentSchema = z
  .object({
    $type: z.literal(MEDIA_DOCUMENT_TYPE),
    document: BlobRefSchema,
    alt: mediaAltSchema,
    caption: mediaCaptionSchema.optional(),
  })
  .passthrough();

export type MediaDocument = z.infer<typeof MediaDocumentSchema>;

const KNOWN_MEDIA_TYPES: ReadonlySet<string> = new Set(MEDIA_ITEM_TYPES);

/**
 * A media union member Sifa does not define. The lexicon union is open, so
 * another app may add item types; they are kept as written and skipped on
 * display. A known `$type` never lands here: it must validate as its member.
 */
export const UnknownMediaItemSchema = z
  .object({
    $type: z.string().refine((t) => !KNOWN_MEDIA_TYPES.has(t), {
      message: 'Known media types must validate as their own member',
    }),
  })
  .passthrough();

export type UnknownMediaItem = z.infer<typeof UnknownMediaItemSchema>;

/**
 * One entry of a `media` array on `id.sifa.profile.project`,
 * `id.sifa.project.self`, `id.sifa.profile.presentation` and
 * `id.sifa.profile.presentationDelivery`. Discriminated on `$type`; items with
 * an unknown `$type` pass through so a Sifa edit never drops them.
 */
export const MediaItemSchema = z.union([
  z.discriminatedUnion('$type', [MediaImageSchema, MediaVideoSchema, MediaDocumentSchema]),
  UnknownMediaItemSchema,
]);

export type MediaItem = z.infer<typeof MediaItemSchema>;

/**
 * The `media` field shared by the record schemas: display order, the first
 * image is the featured image. No array cap: lexicons constrain meaning, apps
 * constrain amounts (singi-labs/sifa-workspace#833).
 */
export const mediaArraySchema = z.array(MediaItemSchema);

export function isMediaImage(item: MediaItem): item is MediaImage {
  return item.$type === MEDIA_IMAGE_TYPE;
}

export function isMediaVideo(item: MediaItem): item is MediaVideo {
  return item.$type === MEDIA_VIDEO_TYPE;
}

export function isMediaDocument(item: MediaItem): item is MediaDocument {
  return item.$type === MEDIA_DOCUMENT_TYPE;
}

/** The first image in a media array, which the lexicon defines as the featured image. */
export function featuredMediaImage(
  media: readonly MediaItem[] | undefined,
): MediaImage | undefined {
  return media?.find(isMediaImage);
}
