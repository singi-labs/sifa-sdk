import { describe, expect, it } from 'vitest';

import type { ActivityItem } from './activity-item.js';
import { streamCardContent } from './stream-card-content.js';
import { streamCardVMSchema } from './stream-card-vm-schema.js';
import { toStreamCardVM, toStreamCardVMs } from './to-stream-card-vm.js';
import { isVisibleActivityItem } from '../cards/visibility.js';

const DID = 'did:plc:author';

function bskyPost(overrides: Partial<ActivityItem> = {}): ActivityItem {
  return {
    uri: `at://${DID}/app.bsky.feed.post/3kpost`,
    cid: 'bafyreipost',
    collection: 'app.bsky.feed.post',
    rkey: '3kpost',
    appId: 'bluesky',
    appName: 'Bluesky',
    category: 'Posts',
    indexedAt: '2026-07-17T12:00:00.000Z',
    record: {
      $type: 'app.bsky.feed.post',
      text: 'hello sky',
      createdAt: '2026-07-17T11:59:00.000Z',
    },
    ...overrides,
  };
}

describe('toStreamCardVM — verb titles', () => {
  it('drops the app name for plain posts (the source pill already shows it)', () => {
    expect(toStreamCardVM(bskyPost()).title).toBe('Posted');
  });

  it('drops the app name for reposts', () => {
    const repost = bskyPost({
      uri: `at://${DID}/app.bsky.feed.repost/3krp`,
      collection: 'app.bsky.feed.repost',
      rkey: '3krp',
      record: { $type: 'app.bsky.feed.repost', createdAt: '2026-07-17T11:00:00.000Z' },
    });
    expect(toStreamCardVM(repost).title).toBe('Reposted');
  });

  it('titles a Popfeed review with the "reviewed" verb, keeping the app', () => {
    const review = bskyPost({
      uri: `at://${DID}/social.popfeed.feed.review/3krv`,
      collection: 'social.popfeed.feed.review',
      rkey: '3krv',
      appId: 'popfeed',
      appName: 'Popfeed',
      record: { title: 'Sugar', createdAt: '2026-07-17T11:00:00.000Z' },
    });
    const vm = toStreamCardVM(review);
    expect(vm.verb).toBe('reviewed');
    expect(vm.title).toBe('Reviewed');
  });

  it('uses bare "Shared" for the generic fallback (app shown by the pill)', () => {
    const item = bskyPost({
      uri: `at://${DID}/com.example.widget/1`,
      collection: 'com.example.widget',
      rkey: '1',
      appId: 'com.example',
      appName: 'Example',
      record: { name: 'a widget' },
    });
    const vm = toStreamCardVM(item);
    expect(vm.verb).toBe('created');
    expect(vm.title).toBe('Shared');
  });
});

describe('toStreamCardVM — pckt mini posts', () => {
  const pckt = (record: Record<string, unknown>): ActivityItem =>
    bskyPost({
      uri: `at://${DID}/blog.pckt.mini.post/3k`,
      collection: 'blog.pckt.mini.post',
      rkey: '3k',
      appId: 'pckt',
      appName: 'Pckt',
      record: { $type: 'blog.pckt.mini.post', createdAt: '2026-10-13T00:00:00Z', ...record },
    });

  // A reply names what it answered, not "Wrote {their title}", which read as if
  // the replier had written the referenced article.
  it('titles a reply "Replied to" its subject', () => {
    const vm = toStreamCardVM({
      ...pckt({
        text: 'great read',
        reply: {
          parent: { uri: 'at://did:plc:other/site.standard.document/3d', cid: 'c' },
          root: { uri: 'at://did:plc:other/site.standard.document/3d', cid: 'c' },
        },
      }),
      subjectTitle: 'thoughts on attie',
      subjectUrl: 'https://other.example/thoughts-on-attie',
    });
    expect(vm.verb).toBe('replied');
    expect(vm.title).toBe('Replied to');
    expect(streamCardContent(vm)).toEqual({
      text: 'thoughts on attie',
      url: 'https://other.example/thoughts-on-attie',
    });
  });

  it('treats a reply that only carries reply.root as a reply', () => {
    const vm = toStreamCardVM(
      pckt({ text: 'hi', reply: { root: { uri: 'at://did:plc:o/site.standard.document/3d' } } }),
    );
    expect(vm.verb).toBe('replied');
  });

  it('keeps "Wrote" for a standalone mini post', () => {
    const vm = toStreamCardVM(pckt({ text: 'hello' }));
    expect(vm.verb).toBe('wrote');
    expect(vm.title).toBe('Wrote');
  });
});

describe('toStreamCardVM — generic / unknown', () => {
  const item: ActivityItem = {
    uri: `at://${DID}/com.example.widget/1`,
    cid: 'bafyreiwidget',
    collection: 'com.example.widget',
    rkey: '1',
    appId: 'com.example',
    appName: 'Example',
    category: 'Other',
    indexedAt: '2026-07-17T09:00:00.000Z',
    record: { name: 'a widget' },
  };

  it('produces a schema-valid VM with the default verb and extracts record text', () => {
    const vm = toStreamCardVM(item);
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
    expect(vm.verb).toBe('created');
    // Unknown collections fall back to the bare "Shared" title (pill shows the app).
    expect(vm.title).toBe('Shared');
    // `name` is a recognized human-visible field → a text body.
    expect(vm.body).toEqual({ kind: 'text', text: 'a widget' });
  });

  it('degrades to an empty generic body when no content field is present', () => {
    const vm = toStreamCardVM({ ...item, record: { createdAt: '2026-07-17T09:00:00.000Z' } });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
    expect(vm.body).toEqual({ kind: 'generic' });
    expect(vm.media).toBeUndefined();
    expect(vm.externalLink).toBeUndefined();
  });

  it('defaults source.color to a token name (not a hex literal)', () => {
    const vm = toStreamCardVM(item);
    expect(vm.source).toEqual({ appId: 'com.example', label: 'Example', color: 'slate' });
    expect(vm.source.color).not.toMatch(/^#/);
  });

  it('resolves source.color through the injected resolver when provided', () => {
    const vm = toStreamCardVM(item, {
      resolveSourceColor: (id) => (id === 'com.example' ? 'indigo' : undefined),
    });
    expect(vm.source.color).toBe('indigo');
  });

  it('falls back to indexedAt when the record has no createdAt', () => {
    const vm = toStreamCardVM(item);
    expect(vm.timestamp).toBe('2026-07-17T09:00:00.000Z');
  });

  it('reads a validated publicationTheme off the record when present', () => {
    const themed = toStreamCardVM({
      ...item,
      record: {
        name: 'themed',
        publicationTheme: {
          background: { r: 10, g: 20, b: 30 },
          foreground: { r: 240, g: 240, b: 240 },
          accent: { r: 67, g: 133, b: 190 },
        },
      },
    });
    expect(themed.theme?.accent).toEqual({ r: 67, g: 133, b: 190 });
  });

  // The CTA text color: without it a themed card cannot keep its publisher's
  // colors and readable contrast.
  it('carries a valid accentForeground, and drops an invalid one', () => {
    const base = {
      background: { r: 10, g: 20, b: 30 },
      foreground: { r: 240, g: 240, b: 240 },
      accent: { r: 67, g: 133, b: 190 },
    };
    const themed = toStreamCardVM({
      ...item,
      record: {
        name: 't',
        publicationTheme: { ...base, accentForeground: { r: 255, g: 255, b: 255 } },
      },
    });
    expect(themed.theme?.accentForeground).toEqual({ r: 255, g: 255, b: 255 });
    const invalid = toStreamCardVM({
      ...item,
      record: {
        name: 't',
        publicationTheme: { ...base, accentForeground: { r: 999, g: 0, b: 0 } },
      },
    });
    expect(invalid.theme?.accent).toEqual(base.accent);
    expect(invalid.theme?.accentForeground).toBeUndefined();
  });

  it('ignores an invalid publicationTheme', () => {
    const vm = toStreamCardVM({
      ...item,
      record: { name: 'x', publicationTheme: { background: { r: 999, g: 0, b: 0 } } },
    });
    expect(vm.theme).toBeUndefined();
  });
});

describe('toStreamCardVM — Bluesky post', () => {
  it('maps text into a text body and prefers record.createdAt for the timestamp', () => {
    const vm = toStreamCardVM(bskyPost());
    expect(vm.verb).toBe('posted');
    expect(vm.tier).toBe('creation');
    expect(vm.body).toEqual({ kind: 'text', text: 'hello sky' });
    expect(vm.timestamp).toBe('2026-07-17T11:59:00.000Z');
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('carries image embeds as blob refs (did + cid), not resolved URLs', () => {
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: 'with pics',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.images',
            images: [
              {
                alt: 'a cat',
                image: { $type: 'blob', ref: { $link: 'bafkreicat' }, mimeType: 'image/jpeg' },
                aspectRatio: { width: 1000, height: 750 },
              },
            ],
          },
        },
      }),
    );
    expect(vm.media).toHaveLength(1);
    expect(vm.media?.[0]).toEqual({
      did: DID,
      cid: 'bafkreicat',
      alt: 'a cat',
      aspectRatio: { width: 1000, height: 750 },
      mimeType: 'image/jpeg',
    });
    // Blob refs, not baked CDN URLs.
    expect(JSON.stringify(vm.media)).not.toContain('cdn.bsky.app');
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('maps an external embed into externalLink', () => {
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: '',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.external',
            external: {
              uri: 'https://example.com/article',
              title: 'An Article',
              description: 'desc',
            },
          },
        },
      }),
    );
    expect(vm.externalLink).toEqual({ url: 'https://example.com/article', title: 'An Article' });
    // No text → body reflects the primary content (a link).
    expect(vm.body).toEqual({ kind: 'link' });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('carries hydrated #view image embeds as resolved URLs (thumb over fullsize)', () => {
    // The AppView-hydrated shape sifa-api actually feeds the transform
    // (mergeResolvedEmbed replaces record.embed with post.embed): images carry
    // resolved `thumb`/`fullsize` CDN URLs and NO `image` blob ref.
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: 'with pics',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.images#view',
            images: [
              {
                alt: 'a cat',
                thumb: 'https://cdn.bsky.app/img/feed_thumbnail/plain/did:plc:author/bafcat@jpeg',
                fullsize: 'https://cdn.bsky.app/img/feed_fullsize/plain/did:plc:author/bafcat@jpeg',
                aspectRatio: { width: 1000, height: 750 },
              },
            ],
          },
        },
      }),
    );
    expect(vm.media).toHaveLength(1);
    expect(vm.media?.[0]).toEqual({
      url: 'https://cdn.bsky.app/img/feed_thumbnail/plain/did:plc:author/bafcat@jpeg',
      alt: 'a cat',
      aspectRatio: { width: 1000, height: 750 },
    });
    // The embed is the primary content, so it takes the body kind (`media`);
    // the caption rides along on the body's `text`. A `text` body would make
    // the dispatch render the caption alone and drop the image.
    expect(vm.body).toEqual({ kind: 'media', text: 'with pics' });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('gives a captioned image post a media body carrying the caption (embed wins over text)', () => {
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: 'my cat',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.images',
            images: [
              {
                alt: 'a cat',
                image: { $type: 'blob', ref: { $link: 'bafkreicat' }, mimeType: 'image/jpeg' },
              },
            ],
          },
        },
      }),
    );
    expect(vm.media).toHaveLength(1);
    // Media body, NOT text — so the renderer draws the image, with the caption.
    expect(vm.body).toEqual({ kind: 'media', text: 'my cat' });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('gives a captioned external-link post a link body carrying the caption (embed wins over text)', () => {
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: 'worth a read',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.external',
            external: {
              uri: 'https://example.com/article',
              title: 'An Article',
              description: 'desc',
            },
          },
        },
      }),
    );
    expect(vm.externalLink).toEqual({ url: 'https://example.com/article', title: 'An Article' });
    // Link body, NOT text — so the renderer draws the link preview, with the caption.
    expect(vm.body).toEqual({ kind: 'link', text: 'worth a read' });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('carries the external embed thumb (resolved #view URL) into externalLink', () => {
    // A Bluesky GIF (tenor/klipy) arrives as an external#view embed whose
    // `thumb` is a resolved cdn.bsky.app URL. Without it the card renders as a
    // bare text link and the GIF poster is invisible on page.sifa.id/{h}/now.
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: '',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.external#view',
            external: {
              uri: 'https://static.klipy.com/ii/abc/72/4f/Qel',
              title: 'Data Intensifies - Star Trek Meme',
              description: '',
              thumb: 'https://cdn.bsky.app/img/feed_thumbnail/plain/did:plc:author/bafgif@jpeg',
            },
          },
        },
      }),
    );
    expect(vm.externalLink).toEqual({
      url: 'https://static.klipy.com/ii/abc/72/4f/Qel',
      title: 'Data Intensifies - Star Trek Meme',
      thumb: 'https://cdn.bsky.app/img/feed_thumbnail/plain/did:plc:author/bafgif@jpeg',
    });
    expect(vm.body).toEqual({ kind: 'link' });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('unwraps recordWithMedia#view to reach hydrated image URLs', () => {
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: 'quote + pic',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.recordWithMedia#view',
            record: { record: { uri: 'at://did:plc:x/app.bsky.feed.post/y', cid: 'bafq' } },
            media: {
              $type: 'app.bsky.embed.images#view',
              images: [
                {
                  alt: '',
                  thumb: 'https://cdn.bsky.app/img/feed_thumbnail/plain/did:plc:author/bafpic@jpeg',
                  fullsize:
                    'https://cdn.bsky.app/img/feed_fullsize/plain/did:plc:author/bafpic@jpeg',
                },
              ],
            },
          },
        },
      }),
    );
    expect(vm.media?.[0]).toMatchObject({
      url: 'https://cdn.bsky.app/img/feed_thumbnail/plain/did:plc:author/bafpic@jpeg',
    });
  });

  it('unwraps recordWithMedia to reach the image blobs', () => {
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          text: 'quote + pic',
          createdAt: '2026-07-17T11:00:00.000Z',
          embed: {
            $type: 'app.bsky.embed.recordWithMedia',
            record: { record: { uri: 'at://did:plc:x/app.bsky.feed.post/y', cid: 'bafq' } },
            media: {
              $type: 'app.bsky.embed.images',
              images: [{ alt: '', image: { $type: 'blob', ref: { $link: 'bafkreipic' } } }],
            },
          },
        },
      }),
    );
    expect(vm.media?.[0]).toMatchObject({ did: DID, cid: 'bafkreipic' });
  });
});

describe('toStreamCardVM — repost', () => {
  it('normalizes the subject through the same transform as a post subject', () => {
    const repost: ActivityItem = {
      uri: `at://${DID}/app.bsky.feed.repost/3krepost`,
      cid: 'bafyreirepost',
      collection: 'app.bsky.feed.repost',
      rkey: '3krepost',
      appId: 'bluesky',
      appName: 'Bluesky',
      category: 'Posts',
      indexedAt: '2026-07-17T13:00:00.000Z',
      record: {
        $type: 'app.bsky.feed.repost',
        subject: { uri: `at://${DID}/app.bsky.feed.post/3kpost`, cid: 'bafyreipost' },
        createdAt: '2026-07-17T13:00:00.000Z',
      },
      subject: bskyPost(),
    };
    const vm = toStreamCardVM(repost);
    expect(vm.verb).toBe('reposted');
    expect(vm.subject?.kind).toBe('post');
    if (vm.subject?.kind === 'post') {
      expect(vm.subject.post.verb).toBe('posted');
      expect(vm.subject.post.body).toEqual({ kind: 'text', text: 'hello sky' });
    }
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });
});

describe('toStreamCardVM — author identity', () => {
  it('populates author from the AppView-injected handle/displayName/avatar + did from the uri', () => {
    const vm = toStreamCardVM(
      bskyPost({
        authorHandle: 'alice.test',
        authorDisplayName: 'Alice',
        authorAvatar: 'https://cdn.example/avatar/alice.jpg',
      }),
    );
    expect(vm.author).toEqual({
      did: DID,
      handle: 'alice.test',
      displayName: 'Alice',
      avatar: 'https://cdn.example/avatar/alice.jpg',
    });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('carries the original author onto a quote/repost subject via the same recursion', () => {
    const repost: ActivityItem = {
      uri: `at://${DID}/app.bsky.feed.repost/3krepost`,
      cid: 'bafyreirepost',
      collection: 'app.bsky.feed.repost',
      rkey: '3krepost',
      appId: 'bluesky',
      appName: 'Bluesky',
      category: 'Posts',
      indexedAt: '2026-07-17T13:00:00.000Z',
      record: {
        $type: 'app.bsky.feed.repost',
        subject: { uri: 'at://did:plc:bob/app.bsky.feed.post/3kop', cid: 'bafyreiop' },
        createdAt: '2026-07-17T13:00:00.000Z',
      },
      // The reposted OP is a separate ActivityItem carrying its own author.
      subject: bskyPost({
        uri: 'at://did:plc:bob/app.bsky.feed.post/3kop',
        authorHandle: 'bob.test',
        authorDisplayName: 'Bob',
        authorAvatar: 'https://cdn.example/avatar/bob.jpg',
      }),
    };
    const vm = toStreamCardVM(repost);
    expect(vm.subject?.kind).toBe('post');
    if (vm.subject?.kind === 'post') {
      expect(vm.subject.post.author).toEqual({
        did: 'did:plc:bob',
        handle: 'bob.test',
        displayName: 'Bob',
        avatar: 'https://cdn.example/avatar/bob.jpg',
      });
    } else {
      throw new Error('expected a post subject');
    }
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('omits author when no identity is available (no did in the uri, no author fields)', () => {
    const vm = toStreamCardVM({
      uri: 'https://example.social/@nobody/123',
      cid: 'bafyreifedi',
      collection: 'fediverse.post',
      rkey: '123',
      appId: 'fediverse',
      appName: 'Fediverse',
      category: 'Posts',
      indexedAt: '2026-07-17T09:00:00.000Z',
      record: { $type: 'fediverse.post', excerpt: 'hi' },
    });
    expect(vm.author).toBeUndefined();
  });
});

describe('toStreamCardVM — sourceUrl', () => {
  it('links a Bluesky post to its bsky.app permalink from the AppView-injected authorHandle', () => {
    // resolveCardUrl's bluesky pattern keys on the handle
    // (https://bsky.app/profile/{handle}/post/{rkey}). The per-author snapshot
    // lets the api inject item.authorHandle so posts resolve.
    const vm = toStreamCardVM(bskyPost({ authorHandle: 'alice.test' }));
    expect(vm.sourceUrl).toBe('https://bsky.app/profile/alice.test/post/3kpost');
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('falls back to a handle carried on the record when item.authorHandle is absent', () => {
    const vm = toStreamCardVM(
      bskyPost({
        record: {
          $type: 'app.bsky.feed.post',
          text: 'hello sky',
          handle: 'bob.test',
          createdAt: '2026-07-17T11:59:00.000Z',
        },
      }),
    );
    expect(vm.sourceUrl).toBe('https://bsky.app/profile/bob.test/post/3kpost');
  });

  it('omits sourceUrl for a Bluesky post when no handle is available', () => {
    // The transform only has the author DID (from the uri); the bluesky pattern
    // needs a handle, so resolveCardUrl returns null and sourceUrl is absent.
    const vm = toStreamCardVM(bskyPost());
    expect(vm.sourceUrl).toBeUndefined();
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('resolves sourceUrl from the record uri for a did-addressable app', () => {
    const event = bskyPost({
      uri: `at://${DID}/community.lexicon.calendar.event/3kevent`,
      collection: 'community.lexicon.calendar.event',
      rkey: '3kevent',
      appId: 'smokesignal',
      appName: 'Community Calendar',
      record: { name: 'ATmosphereConf', createdAt: '2026-07-17T11:00:00.000Z' },
    });
    const vm = toStreamCardVM(event);
    expect(vm.sourceUrl).toBe(`https://atmo.rsvp/p/${DID}/e/3kevent`);
  });

  it('resolves a record-derived sourceUrl even when the uri carries no did', () => {
    // The following feed can key an item by handle rather than did, so
    // didFromUri finds nothing. A Standard site's URL comes from the record
    // (siteUrl + path), not the author did, so it must still resolve —
    // otherwise the feed renders an unlinked "Published: {title}".
    const vm = toStreamCardVM({
      uri: 'at://ewancroft.uk/site.standard.document/3mv',
      cid: 'bafx',
      collection: 'site.standard.document',
      rkey: '3mv',
      appId: 'standard',
      appName: 'Standard',
      category: 'Articles',
      indexedAt: '2026-07-17T09:00:00.000Z',
      record: {
        $type: 'site.standard.document',
        title: 'I Still Built It',
        siteUrl: 'https://blog.ewancroft.uk',
        path: '/3mv',
      },
    });
    expect(vm.sourceUrl).toBe('https://blog.ewancroft.uk/3mv');
  });

  it('still omits a did/handle-only sourceUrl when the uri carries no did and no handle', () => {
    // A bsky permalink needs a handle; with neither did (no did in the uri) nor
    // handle, relaxing the did guard must NOT fabricate a broken link.
    const vm = toStreamCardVM({
      uri: 'at://not-a-did/app.bsky.feed.post/3kpost',
      cid: 'bafyreipost',
      collection: 'app.bsky.feed.post',
      rkey: '3kpost',
      appId: 'bluesky',
      appName: 'Bluesky',
      category: 'Posts',
      indexedAt: '2026-07-17T09:00:00.000Z',
      record: { $type: 'app.bsky.feed.post', text: 'hi', createdAt: '2026-07-17T09:00:00.000Z' },
    });
    expect(vm.sourceUrl).toBeUndefined();
  });

  it('omits sourceUrl for an unknown / unlinkable collection', () => {
    const vm = toStreamCardVM({
      uri: `at://${DID}/com.example.widget/1`,
      cid: 'bafyreiwidget',
      collection: 'com.example.widget',
      rkey: '1',
      appId: 'com.example',
      appName: 'Example',
      category: 'Other',
      indexedAt: '2026-07-17T09:00:00.000Z',
      record: { name: 'a widget' },
    });
    expect(vm.sourceUrl).toBeUndefined();
  });

  it('computes sourceUrl for the repost subject from the subject item authorHandle', () => {
    // The subject is a separate ActivityItem; the api sets its own authorHandle
    // (the reposted author), so the recursion resolves it independently.
    const repost = bskyPost({
      uri: `at://${DID}/app.bsky.feed.repost/3krepost`,
      collection: 'app.bsky.feed.repost',
      rkey: '3krepost',
      record: { $type: 'app.bsky.feed.repost', createdAt: '2026-07-17T13:00:00.000Z' },
      subject: bskyPost({ authorHandle: 'alice.test' }),
    });
    const vm = toStreamCardVM(repost);
    // The repost item has no handle → no sourceUrl.
    expect(vm.sourceUrl).toBeUndefined();
    if (vm.subject?.kind === 'post') {
      expect(vm.subject.post.sourceUrl).toBe('https://bsky.app/profile/alice.test/post/3kpost');
    } else {
      throw new Error('expected a post subject');
    }
  });
});

describe('toStreamCardVMs — batch + visibility filter', () => {
  it('drops items that fail isVisibleActivityItem and maps the rest', () => {
    const visible = bskyPost();
    const hidden: ActivityItem = {
      uri: `at://${DID}/at.margin.bookmark/1`,
      cid: 'bafyreibm',
      collection: 'at.margin.bookmark',
      rkey: '1',
      appId: 'margin',
      appName: 'Margin',
      category: 'Other',
      indexedAt: '2026-07-17T08:00:00.000Z',
      record: { note: 'no source url here' },
    };
    const vms = toStreamCardVMs([visible, hidden]);
    expect(vms).toHaveLength(1);
    expect(vms[0]?.uri).toBe(visible.uri);
  });
});

describe('hypercert details passthrough', () => {
  const details = {
    contributorCount: 16,
    contributors: [
      {
        displayName: 'essential-randomness',
        imageUrl: 'https://avatars.githubusercontent.com/u/47095486?v=4',
        identifier: 'https://github.com/essential-randomness',
        weight: 47.29,
      },
    ],
    attachments: [{ title: 'Repository', url: 'https://github.com/hypercerts-org' }],
  };

  const claimItem = {
    uri: 'at://did:plc:abc/org.hypercerts.claim.activity/3mi5vrbzknavp',
    cid: 'bafytest',
    collection: 'org.hypercerts.claim.activity',
    rkey: '3mi5vrbzknavp',
    record: { $type: 'org.hypercerts.claim.activity', title: 'atmosphereconf' },
    indexedAt: '2026-03-29T00:36:57.599Z',
    appId: 'hypercerts',
    appName: 'Hypercerts',
    category: 'Impact',
  };

  it('carries hypercertDetails through the transform', () => {
    // Regression: the field reached the api but was dropped here, so stream
    // cards silently fell back to a bare contributor count.
    const [vm] = toStreamCardVMs([{ ...claimItem, hypercertDetails: details }]);
    expect(vm?.hypercertDetails).toEqual(details);
  });

  it('leaves hypercertDetails unset when the item has none', () => {
    const [vm] = toStreamCardVMs([claimItem]);
    expect(vm?.hypercertDetails).toBeUndefined();
  });

  it('produces a VM that still satisfies the schema', () => {
    const [vm] = toStreamCardVMs([{ ...claimItem, hypercertDetails: details }]);
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });
});

describe('certified details passthrough', () => {
  const details = {
    badge: {
      title: 'AI Readiness Evaluator',
      description: 'Awarded to credentialed evaluators authorized to conduct assessments.',
      icon: '\u{1F3C5}',
      badgeType: 'evaluator',
    },
    recipient: { did: 'did:plc:rs55', handle: 'sharfyae.bsky.social', displayName: 'Sharfy' },
  };

  const awardItem = {
    uri: 'at://did:plc:abc/app.certified.badge.award/3mqlu7nr4lb2i',
    cid: 'bafytest',
    collection: 'app.certified.badge.award',
    rkey: '3mqlu7nr4lb2i',
    record: { $type: 'app.certified.badge.award' },
    indexedAt: '2026-07-14T09:08:00.947Z',
    appId: 'certified',
    appName: 'Certified',
    category: 'Endorsements',
  };

  it('carries certifiedDetails through the transform', () => {
    const [vm] = toStreamCardVMs([{ ...awardItem, certifiedDetails: details }]);
    expect(vm?.certifiedDetails).toEqual(details);
  });

  it('produces a VM that still satisfies the schema', () => {
    const [vm] = toStreamCardVMs([{ ...awardItem, certifiedDetails: details }]);
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });
});

describe('certified badge response visibility', () => {
  it('hides a rejected badge and shows an accepted one', () => {
    // A badge you declined is not a credential, and publishing declined
    // badges would be a poor call.
    expect(isVisibleActivityItem('app.certified.badge.response', { response: 'accepted' })).toBe(
      true,
    );
    expect(isVisibleActivityItem('app.certified.badge.response', { response: 'rejected' })).toBe(
      false,
    );
    expect(isVisibleActivityItem('app.certified.badge.response', {})).toBe(false);
  });
});

describe('at.marque.domain — the registered domain is the link', () => {
  const marque = (domain: unknown): ActivityItem => ({
    uri: `at://${DID}/at.marque.domain/3kdom`,
    cid: 'bafyreidom',
    collection: 'at.marque.domain',
    rkey: '3kdom',
    appId: 'marque',
    appName: 'Marque',
    category: 'Domains',
    indexedAt: '2026-07-17T12:00:00.000Z',
    record: { $type: 'at.marque.domain', domain, createdAt: '2026-07-17T11:00:00.000Z' },
  });

  it('links to https://<domain> and shows the domain as content', () => {
    const vm = toStreamCardVM(marque('atmoco.at'));
    expect(vm.title).toBe('Registered');
    expect(vm.sourceUrl).toBe('https://atmoco.at');
    expect(streamCardContent(vm)).toEqual({ text: 'atmoco.at', url: 'https://atmoco.at' });
  });

  it('does not fabricate a link from a non-domain value', () => {
    expect(toStreamCardVM(marque('not a domain')).sourceUrl).toBeUndefined();
    expect(toStreamCardVM(marque(undefined)).sourceUrl).toBeUndefined();
  });
});

describe('toStreamCardVM — userinput feedback context', () => {
  const SPACE_URI = 'at://did:plc:opencode/app.userinput.space/3space';
  const discussion = (overrides: Partial<ActivityItem> = {}): ActivityItem =>
    bskyPost({
      uri: `at://${DID}/app.userinput.discussion/3d`,
      collection: 'app.userinput.discussion',
      rkey: '3d',
      appId: 'userinput',
      appName: 'User Input',
      category: 'Feedback',
      record: {
        $type: 'app.userinput.discussion',
        title: 'beans support?',
        body: 'would love beans',
        space: { uri: SPACE_URI, cid: 'c' },
        createdAt: '2026-12-28T00:00:00Z',
      },
      ...overrides,
    });

  it('titles a discussion "Posted feedback" and keeps its own title as content', () => {
    const vm = toStreamCardVM(discussion());
    expect(vm.verb).toBe('postedFeedback');
    expect(vm.title).toBe('Posted feedback');
    expect(streamCardContent(vm)?.text).toBe('beans support?');
    expect(vm.context).toBeUndefined();
  });

  it('folds the api-resolved space onto the VM as context', () => {
    const vm = toStreamCardVM(
      discussion({
        contextTitle: 'OpenCode',
        contextUrl: 'https://userinput.app/s/did:plc:opencode/3space',
      }),
    );
    expect(vm.context).toEqual({
      title: 'OpenCode',
      url: 'https://userinput.app/s/did:plc:opencode/3space',
    });
    expect(streamCardVMSchema.safeParse(vm).success).toBe(true);
  });

  it('keeps a context title without a url', () => {
    const vm = toStreamCardVM(discussion({ contextTitle: 'OpenCode' }));
    expect(vm.context).toEqual({ title: 'OpenCode' });
  });

  it('ignores a blank context title', () => {
    const vm = toStreamCardVM(discussion({ contextTitle: '  ', contextUrl: 'https://x.test' }));
    expect(vm.context).toBeUndefined();
  });

  it('trims the title and drops a url that is not http(s)', () => {
    expect(toStreamCardVM(discussion({ contextTitle: '  OpenCode ' })).context).toEqual({
      title: 'OpenCode',
    });
    for (const contextUrl of [SPACE_URI, 'javascript:alert(1)', 'data:text/html,x', '  ']) {
      const vm = toStreamCardVM(discussion({ contextTitle: 'OpenCode', contextUrl }));
      expect(vm.context).toEqual({ title: 'OpenCode' });
    }
  });

  it('gives a reply both the replied-to discussion and the space it lives in', () => {
    const vm = toStreamCardVM(
      bskyPost({
        uri: `at://${DID}/app.userinput.reply/3r`,
        collection: 'app.userinput.reply',
        rkey: '3r',
        appId: 'userinput',
        appName: 'User Input',
        category: 'Feedback',
        record: {
          $type: 'app.userinput.reply',
          body: 'same here',
          subject: { uri: 'at://did:plc:jp/app.userinput.discussion/3x', cid: 'c' },
          createdAt: '2026-12-28T00:00:00Z',
        },
        subjectTitle: 'OpenCode Go signin appears not to work?',
        subjectUrl: 'https://userinput.app/d/did:plc:jp/3x',
        contextTitle: 'OpenCode',
        contextUrl: 'https://userinput.app/s/did:plc:opencode/3space',
      }),
    );
    expect(vm.title).toBe('Replied to');
    expect(streamCardContent(vm)).toEqual({
      text: 'OpenCode Go signin appears not to work?',
      url: 'https://userinput.app/d/did:plc:jp/3x',
    });
    expect(vm.context).toEqual({
      title: 'OpenCode',
      url: 'https://userinput.app/s/did:plc:opencode/3space',
    });
  });
});
