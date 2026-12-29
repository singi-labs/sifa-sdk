import { parseBlobProxyUrl } from '../format/blob-proxy-url.js';
import type { BlobRef } from '../schemas/blob-ref.js';
import {
  MEDIA_DOCUMENT_TYPE,
  MEDIA_IMAGE_TYPE,
  MEDIA_VIDEO_TYPE,
  type AspectRatio,
  type MediaDocument,
  type MediaImage,
  type MediaVideo,
} from '../schemas/media.js';

/**
 * Media items as `id.sifa.getProfileView` serves them (singi-labs/sifa-workspace#832).
 * The AppView has already replaced blob references with absolute proxy URLs and
 * dropped items it cannot render; `$type` says which view each item is.
 */
export interface MediaImageView {
  $type: 'id.sifa.getProfileView#mediaImageView';
  /** Small rendition, for cards and grids. */
  thumbUrl: string;
  /** Large rendition, for lightboxes and detail pages. */
  largeUrl: string;
  alt: string;
  caption?: string;
  aspectRatio?: AspectRatio;
  mimeType: string;
  size: number;
}

export interface MediaVideoView {
  $type: 'id.sifa.getProfileView#mediaVideoView';
  url: string;
  alt: string;
  caption?: string;
  mimeType: string;
  size: number;
  /** True when the AppView streams it for a native player; false means offer a download link. */
  playable: boolean;
}

export interface MediaDocumentView {
  $type: 'id.sifa.getProfileView#mediaDocumentView';
  url: string;
  alt: string;
  caption?: string;
  mimeType: string;
  size: number;
}

export type MediaView = MediaImageView | MediaVideoView | MediaDocumentView;

export function isMediaImageView(item: MediaView): item is MediaImageView {
  return item.$type === 'id.sifa.getProfileView#mediaImageView';
}

export function isMediaVideoView(item: MediaView): item is MediaVideoView {
  return item.$type === 'id.sifa.getProfileView#mediaVideoView';
}

export function isMediaDocumentView(item: MediaView): item is MediaDocumentView {
  return item.$type === 'id.sifa.getProfileView#mediaDocumentView';
}

/** The first image of a media list: the featured image, per the lexicon. */
export function featuredMediaImageView(
  media: readonly MediaView[] | undefined,
): MediaImageView | undefined {
  return media?.find(isMediaImageView);
}

function blobFromProxyUrl(url: string, mimeType: string, size: number): BlobRef | null {
  const parsed = parseBlobProxyUrl(url);
  if (!parsed) return null;
  return { $type: 'blob', ref: { $link: parsed.cid }, mimeType, size };
}

/**
 * The record item (`id.sifa.defs#media*`) a served media view came from, so an
 * editor can send the list back on save. The blob CID comes from the proxy
 * URL; `mimeType` and `size` are the stored blob's. Fields the view does not
 * carry (anything another app added to the item) are restored by the AppView,
 * which merges each saved item with the stored one by CID. `null` when the URL
 * is not a Sifa blob proxy URL.
 */
export function mediaItemFromView(view: MediaView): MediaImage | MediaVideo | MediaDocument | null {
  const text = { alt: view.alt, ...(view.caption ? { caption: view.caption } : {}) };
  if (isMediaImageView(view)) {
    const image = blobFromProxyUrl(view.thumbUrl, view.mimeType, view.size);
    if (!image) return null;
    return {
      $type: MEDIA_IMAGE_TYPE,
      image,
      ...text,
      ...(view.aspectRatio ? { aspectRatio: view.aspectRatio } : {}),
    };
  }
  const blob = blobFromProxyUrl(view.url, view.mimeType, view.size);
  if (!blob) return null;
  if (isMediaVideoView(view)) return { $type: MEDIA_VIDEO_TYPE, video: blob, ...text };
  return { $type: MEDIA_DOCUMENT_TYPE, document: blob, ...text };
}
