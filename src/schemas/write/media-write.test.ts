import { describe, expect, it } from 'vitest';

import { PresentationWriteSchema, ProjectWriteSchema } from './index.js';

/**
 * `media` (project, presentation) and `links` (project) on the write side
 * (singi-labs/sifa-workspace#832 step 5). Items reuse the read schemas, so a
 * save carries every item another app wrote, unknown `$type` included. `null`
 * clears the field: the API keeps it on edits that omit it.
 */

const blob = (mimeType: string) => ({
  $type: 'blob',
  ref: { $link: 'bafkreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy' },
  mimeType,
  size: 12_345,
});

const image = {
  $type: 'id.sifa.defs#mediaImage',
  image: blob('image/jpeg'),
  alt: 'Front elevation of the pavilion',
  caption: 'Pavilion, 2024',
  aspectRatio: { width: 4, height: 3 },
};
const document = {
  $type: 'id.sifa.defs#mediaDocument',
  document: blob('application/pdf'),
  alt: 'Project brief',
};
const unknownItem = { $type: 'com.example.media#model3d', model: blob('model/gltf-binary') };

describe('ProjectWriteSchema media and links', () => {
  it('accepts images and documents and keeps them as written', () => {
    const parsed = ProjectWriteSchema.parse({ name: 'Pavilion', media: [image, document] });
    expect(parsed.media).toEqual([image, document]);
  });

  it('keeps a media item whose $type Sifa does not define', () => {
    const parsed = ProjectWriteSchema.parse({ name: 'Pavilion', media: [image, unknownItem] });
    expect(parsed.media).toEqual([image, unknownItem]);
  });

  it('rejects an item without alt text or with empty alt text', () => {
    const { alt: _alt, ...noAlt } = image;
    expect(ProjectWriteSchema.safeParse({ name: 'P', media: [noAlt] }).success).toBe(false);
    expect(
      ProjectWriteSchema.safeParse({ name: 'P', media: [{ ...image, alt: '' }] }).success,
    ).toBe(false);
  });

  it('rejects a known item without its blob', () => {
    const { image: _blob, ...noBlob } = image;
    expect(ProjectWriteSchema.safeParse({ name: 'P', media: [noBlob] }).success).toBe(false);
  });

  it('accepts null media and null links as the clear signal', () => {
    const parsed = ProjectWriteSchema.parse({ name: 'P', media: null, links: null });
    expect(parsed.media).toBeNull();
    expect(parsed.links).toBeNull();
  });

  it('accepts artifact links with the image and document kinds', () => {
    const links = [
      { url: 'https://example.com/photos', kind: 'image' },
      { url: 'https://example.com/brief.pdf', kind: 'document', label: 'Brief' },
    ];
    expect(ProjectWriteSchema.parse({ name: 'P', links }).links).toEqual(links);
  });

  it('rejects a non-http link', () => {
    expect(
      ProjectWriteSchema.safeParse({ name: 'P', links: [{ url: 'javascript:alert(1)' }] }).success,
    ).toBe(false);
  });
});

describe('PresentationWriteSchema media', () => {
  it('accepts slides as a document item next to images', () => {
    const parsed = PresentationWriteSchema.parse({ title: 'Talk', media: [document, image] });
    expect(parsed.media).toEqual([document, image]);
  });

  it('accepts null media as the clear signal', () => {
    expect(PresentationWriteSchema.parse({ title: 'Talk', media: null }).media).toBeNull();
  });
});
