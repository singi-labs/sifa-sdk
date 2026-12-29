import { describe, expect, it } from 'vitest';
import {
  featuredMediaImageView,
  isMediaDocumentView,
  isMediaImageView,
  isMediaVideoView,
  mediaItemFromView,
  type MediaView,
} from './media-view.js';

const image: MediaView = {
  $type: 'id.sifa.getProfileView#mediaImageView',
  thumbUrl: 'https://sifa.id/api/blob/did%3Aplc%3Ax/bafkimg?v=thumb',
  largeUrl: 'https://sifa.id/api/blob/did%3Aplc%3Ax/bafkimg?v=large',
  alt: 'Timber pavilion at dusk',
  mimeType: 'image/jpeg',
  size: 418_000,
};
const video: MediaView = {
  $type: 'id.sifa.getProfileView#mediaVideoView',
  url: 'https://sifa.id/api/blob/did%3Aplc%3Ax/bafkvid?v=video',
  alt: 'Walkthrough',
  mimeType: 'video/mp4',
  size: 48_000_000,
  playable: true,
};
const document: MediaView = {
  $type: 'id.sifa.getProfileView#mediaDocumentView',
  url: 'https://sifa.id/api/blob/did%3Aplc%3Ax/bafkdoc?v=document',
  alt: 'Slides, 24 pages',
  mimeType: 'application/pdf',
  size: 2_100_000,
};

describe('media view guards', () => {
  it('discriminate on $type', () => {
    expect([image, video, document].filter(isMediaImageView)).toEqual([image]);
    expect([image, video, document].filter(isMediaVideoView)).toEqual([video]);
    expect([image, video, document].filter(isMediaDocumentView)).toEqual([document]);
  });
});

describe('featuredMediaImageView', () => {
  it('returns the first image, whatever comes before it', () => {
    expect(featuredMediaImageView([video, document, image])).toBe(image);
  });

  it('returns undefined without images or without media', () => {
    expect(featuredMediaImageView([video])).toBeUndefined();
    expect(featuredMediaImageView(undefined)).toBeUndefined();
  });
});

describe('mediaItemFromView', () => {
  const base = 'https://api.sifa.id';
  const blob = (cid: string, mimeType: string, size: number) => ({
    $type: 'blob',
    ref: { $link: cid },
    mimeType,
    size,
  });

  it('rebuilds an image record item, keeping alt, caption and aspect ratio', () => {
    const view: MediaView = {
      $type: 'id.sifa.getProfileView#mediaImageView',
      thumbUrl: `${base}/api/blob/did%3Aplc%3Ax/bafkimg?v=thumb`,
      largeUrl: `${base}/api/blob/did%3Aplc%3Ax/bafkimg?v=large`,
      alt: 'Front',
      caption: '2024',
      aspectRatio: { width: 4, height: 3 },
      mimeType: 'image/png',
      size: 2048,
    };
    expect(mediaItemFromView(view)).toEqual({
      $type: 'id.sifa.defs#mediaImage',
      image: blob('bafkimg', 'image/png', 2048),
      alt: 'Front',
      caption: '2024',
      aspectRatio: { width: 4, height: 3 },
    });
  });

  it('rebuilds video and document items from their passthrough URLs', () => {
    const video: MediaView = {
      $type: 'id.sifa.getProfileView#mediaVideoView',
      url: `${base}/api/blob/did%3Aplc%3Ax/bafkvid?v=video`,
      alt: 'Walkthrough',
      mimeType: 'video/mp4',
      size: 9000,
      playable: true,
    };
    const doc: MediaView = {
      $type: 'id.sifa.getProfileView#mediaDocumentView',
      url: `${base}/api/blob/did%3Aplc%3Ax/bafkdoc?v=document`,
      alt: 'Brief',
      caption: 'v2',
      mimeType: 'application/pdf',
      size: 4000,
    };
    expect(mediaItemFromView(video)).toEqual({
      $type: 'id.sifa.defs#mediaVideo',
      video: blob('bafkvid', 'video/mp4', 9000),
      alt: 'Walkthrough',
    });
    expect(mediaItemFromView(doc)).toEqual({
      $type: 'id.sifa.defs#mediaDocument',
      document: blob('bafkdoc', 'application/pdf', 4000),
      alt: 'Brief',
      caption: 'v2',
    });
  });

  it('returns null when the URL is not a Sifa blob proxy URL', () => {
    const view: MediaView = {
      $type: 'id.sifa.getProfileView#mediaDocumentView',
      url: 'https://example.com/brief.pdf',
      alt: 'Brief',
      mimeType: 'application/pdf',
      size: 1,
    };
    expect(mediaItemFromView(view)).toBeNull();
  });
});
