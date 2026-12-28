import { describe, expect, it } from 'vitest';
import {
  featuredMediaImageView,
  isMediaDocumentView,
  isMediaImageView,
  isMediaVideoView,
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
