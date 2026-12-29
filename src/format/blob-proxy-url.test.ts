import { describe, expect, it } from 'vitest';

import {
  BLOB_PROXY_VARIANT_KINDS,
  BLOB_PROXY_VARIANTS,
  blobProxyUrl,
  parseBlobProxyUrl,
} from './blob-proxy-url.js';

describe('blobProxyUrl', () => {
  it('builds the sifa-api blob proxy URL with an encoded DID and CID', () => {
    expect(blobProxyUrl('https://sifa.id', 'did:plc:abc', 'bafkcover', 'thumb')).toBe(
      'https://sifa.id/api/blob/did%3Aplc%3Aabc/bafkcover?v=thumb',
    );
  });

  it('strips trailing slashes from the base URL', () => {
    expect(blobProxyUrl('https://sifa.test//', 'did:plc:abc', 'bafkicon', 'avatar')).toBe(
      'https://sifa.test/api/blob/did%3Aplc%3Aabc/bafkicon?v=avatar',
    );
  });
});

describe('blob proxy variants (sifa-workspace#832)', () => {
  it.each(BLOB_PROXY_VARIANTS)('builds a ?v=%s URL', (variant) => {
    expect(blobProxyUrl('https://sifa.id', 'did:plc:abc', 'bafkreicid', variant)).toBe(
      `https://sifa.id/api/blob/did%3Aplc%3Aabc/bafkreicid?v=${variant}`,
    );
  });

  it('assigns every variant a kind, with media variants beside the image renditions', () => {
    expect(Object.keys(BLOB_PROXY_VARIANT_KINDS).sort()).toEqual([...BLOB_PROXY_VARIANTS].sort());
    expect(BLOB_PROXY_VARIANT_KINDS.large).toBe('image');
    expect(BLOB_PROXY_VARIANT_KINDS.video).toBe('video');
    expect(BLOB_PROXY_VARIANT_KINDS.document).toBe('document');
  });
});

describe('parseBlobProxyUrl', () => {
  it('reads did, cid and variant back from a URL blobProxyUrl built', () => {
    const url = blobProxyUrl('https://api.sifa.id/', 'did:plc:abc123', 'bafkreiabc', 'large');
    expect(parseBlobProxyUrl(url)).toEqual({
      did: 'did:plc:abc123',
      cid: 'bafkreiabc',
      variant: 'large',
    });
  });

  it('decodes a did:web with an encoded port', () => {
    const url = blobProxyUrl('https://api.sifa.id', 'did:web:example.com%3A8080', 'bafk', 'thumb');
    expect(parseBlobProxyUrl(url)?.did).toBe('did:web:example.com%3A8080');
  });

  it('returns null for anything that is not a proxy URL', () => {
    expect(
      parseBlobProxyUrl('https://cdn.bsky.app/img/feed_thumbnail/plain/did:plc:a/bafk@jpeg'),
    ).toBeNull();
    expect(parseBlobProxyUrl('https://api.sifa.id/api/blob/did:plc:a/bafk?v=nope')).toBeNull();
    expect(parseBlobProxyUrl('https://api.sifa.id/api/blob/did:plc:a?v=thumb')).toBeNull();
    expect(parseBlobProxyUrl('not a url')).toBeNull();
  });
});
