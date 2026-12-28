import { describe, expect, it } from 'vitest';

import {
  AspectRatioSchema,
  MEDIA_ITEM_TYPES,
  MediaDocumentSchema,
  MediaImageSchema,
  MediaItemSchema,
  MediaVideoSchema,
  isMediaDocument,
  isMediaImage,
  isMediaVideo,
} from './media.js';
import { ProfilePresentationDeliveryRecordSchema } from './profile-presentation-delivery.js';
import { ProfilePresentationRecordSchema } from './profile-presentation.js';
import { ProfileProjectRecordSchema } from './profile-project.js';
import * as sdk from '../index.js';

const blob = (mimeType: string) => ({
  $type: 'blob' as const,
  ref: { $link: 'bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku' },
  mimeType,
  size: 4096,
});

const image = {
  $type: 'id.sifa.defs#mediaImage' as const,
  image: blob('image/jpeg'),
  alt: 'Timber pavilion at dusk',
  caption: 'Main hall, 2026',
  aspectRatio: { width: 3, height: 2 },
};
const video = {
  $type: 'id.sifa.defs#mediaVideo' as const,
  video: blob('video/mp4'),
  alt: 'Walkthrough',
};
const document = {
  $type: 'id.sifa.defs#mediaDocument' as const,
  document: blob('application/pdf'),
  alt: 'Slides, 24 pages',
};

describe('media item schemas (id.sifa.defs#mediaImage / #mediaVideo / #mediaDocument)', () => {
  it('names the three union members', () => {
    expect(MEDIA_ITEM_TYPES).toEqual([
      'id.sifa.defs#mediaImage',
      'id.sifa.defs#mediaVideo',
      'id.sifa.defs#mediaDocument',
    ]);
  });

  it('accepts each member with its blob, alt and optional caption', () => {
    expect(MediaImageSchema.parse(image).alt).toBe('Timber pavilion at dusk');
    expect(MediaVideoSchema.parse(video).caption).toBeUndefined();
    expect(MediaDocumentSchema.parse(document).document.mimeType).toBe('application/pdf');
  });

  it('requires alt and rejects an empty alt', () => {
    const { alt: _alt, ...noAlt } = image;
    expect(MediaImageSchema.safeParse(noAlt).success).toBe(false);
    expect(MediaVideoSchema.safeParse({ ...video, alt: '' }).success).toBe(false);
  });

  it('caps alt at 2000 graphemes and caption at 500', () => {
    expect(MediaImageSchema.safeParse({ ...image, alt: 'a'.repeat(2000) }).success).toBe(true);
    expect(MediaImageSchema.safeParse({ ...image, alt: 'a'.repeat(2001) }).success).toBe(false);
    expect(MediaImageSchema.safeParse({ ...image, caption: 'c'.repeat(501) }).success).toBe(false);
  });

  it('only the image member carries an aspect ratio of positive integers', () => {
    expect(AspectRatioSchema.safeParse({ width: 0, height: 2 }).success).toBe(false);
    expect(AspectRatioSchema.safeParse({ width: 3, height: 2 }).success).toBe(true);
    expect(
      MediaImageSchema.safeParse({ ...image, aspectRatio: { width: 1.5, height: 1 } }).success,
    ).toBe(false);
  });

  it('discriminates the union on $type and rejects a known member that is invalid', () => {
    expect(MediaItemSchema.parse(video)).toEqual(video);
    expect(MediaItemSchema.safeParse({ ...document, alt: '' }).success).toBe(false);
    expect(MediaItemSchema.safeParse({ image: blob('image/png'), alt: 'no type' }).success).toBe(
      false,
    );
  });

  it('keeps the union open: an item with an unknown $type passes through untouched', () => {
    const foreign = {
      $type: 'com.example.media#model3d',
      model: blob('model/gltf-binary'),
      alt: 'x',
    };
    expect(MediaItemSchema.parse(foreign)).toEqual(foreign);
  });

  it('preserves unknown fields on a known member (passthrough for co-writers)', () => {
    const parsed = MediaImageSchema.parse({ ...image, focalPoint: { x: 0.5, y: 0.3 } }) as Record<
      string,
      unknown
    >;
    expect(parsed.focalPoint).toEqual({ x: 0.5, y: 0.3 });
  });

  it('offers type guards per member', () => {
    const items = MediaItemSchema.array().parse([image, video, document, { $type: 'x#y' }]);
    expect(items.filter(isMediaImage)).toHaveLength(1);
    expect(items.filter(isMediaVideo)).toHaveLength(1);
    expect(items.filter(isMediaDocument)).toHaveLength(1);
  });
});

describe('media and links on the record schemas', () => {
  const createdAt = '2026-12-28T12:00:00.000Z';

  it('project accepts media and artifact links with the image and document kinds', () => {
    const parsed = ProfileProjectRecordSchema.parse({
      name: 'Pavilion',
      media: [image, video, document, { $type: 'com.example#other' }],
      links: [
        { url: 'https://example.com/hero.jpg', kind: 'image' },
        { url: 'https://example.com/brochure.pdf', kind: 'document', label: 'Brochure' },
      ],
      createdAt,
    });
    expect(parsed.media).toHaveLength(4);
    expect(parsed.links?.[1]?.kind).toBe('document');
  });

  it('project media and links have no array cap (lexicons constrain meaning, not amounts)', () => {
    const media = Array.from({ length: 600 }, () => image);
    const links = Array.from({ length: 600 }, (_, i) => ({ url: `https://example.com/${i}` }));
    expect(
      ProfileProjectRecordSchema.safeParse({ name: 'P', media, links, createdAt }).success,
    ).toBe(true);
  });

  it('project rejects a media item with an empty alt', () => {
    const result = ProfileProjectRecordSchema.safeParse({
      name: 'P',
      media: [{ ...image, alt: '' }],
      createdAt,
    });
    expect(result.success).toBe(false);
  });

  it('presentation and delivery accept media', () => {
    expect(
      ProfilePresentationRecordSchema.parse({
        title: 'Building with timber',
        media: [document],
        createdAt,
      }).media,
    ).toEqual([document]);
    expect(
      ProfilePresentationDeliveryRecordSchema.parse({ media: [video], createdAt }).media,
    ).toEqual([video]);
  });

  it('aspectRatio keeps co-writer fields like the other media objects', () => {
    const parsed = MediaImageSchema.parse({
      ...image,
      aspectRatio: { width: 3, height: 2, source: 'exif' },
    });
    expect(parsed.aspectRatio).toEqual({ width: 3, height: 2, source: 'exif' });
  });

  // Regression: ArtifactLinkSchema used to live in profile-involvement.ts, which
  // imports from profile-project.ts; importing it back created a cycle that only
  // showed up through the package entry (one side saw `undefined`).
  it('parses project links and involvement collaborators through the package entry', () => {
    const project = sdk.ProfileProjectRecordSchema.safeParse({
      name: 'Pavilion',
      links: [{ url: 'https://example.com/hero.jpg', kind: 'image' }],
      createdAt,
    });
    const involvement = sdk.ProfileInvolvementRecordSchema.safeParse({
      kind: 'id.sifa.defs#involvementOpenSource',
      collaborators: [{ did: 'did:plc:abc123' }],
      createdAt,
    });
    expect(project.success).toBe(true);
    expect(involvement.success).toBe(true);
    expect(sdk.ArtifactLinkSchema).toBeDefined();
  });

  it('records without media still parse (additive field)', () => {
    expect(ProfileProjectRecordSchema.parse({ name: 'P', createdAt }).media).toBeUndefined();
  });
});
