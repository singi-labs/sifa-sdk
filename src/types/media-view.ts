import type { AspectRatio } from '../schemas/media.js';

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
