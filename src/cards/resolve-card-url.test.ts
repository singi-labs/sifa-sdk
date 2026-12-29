import { describe, expect, it } from 'vitest';

import { getAppIdForCollection, resolveCardUrl } from './resolve-card-url.js';

// All test inputs mirror the exact shapes the sifa-web activity-card
// components consume today. Each case asserts the URL that the card
// renders, so the scanner can ask "given this item, what URL would
// the UI link to?" with no UI-side assumptions.

describe('getAppIdForCollection', () => {
  it('maps known collection prefixes to app ids', () => {
    expect(getAppIdForCollection('sh.tangled.graph.repo')).toBe('tangled');
    expect(getAppIdForCollection('org.tangled.repo.declaration')).toBe('tangled');
    expect(getAppIdForCollection('com.whtwnd.blog.entry')).toBe('whitewind');
    expect(getAppIdForCollection('fyi.unravel.frontpage.post')).toBe('frontpage');
    expect(getAppIdForCollection('community.lexicon.calendar.event')).toBe('smokesignal');
    expect(getAppIdForCollection('community.lexicon.calendar.rsvp')).toBe('smokesignal');
    expect(getAppIdForCollection('community.lexicon.bookmarks.bookmark')).toBe('kipclip');
    expect(getAppIdForCollection('com.kipclip.bookmark')).toBe('kipclip');
    expect(getAppIdForCollection('at.margin.bookmark')).toBe('margin');
    expect(getAppIdForCollection('at.margin.annotation')).toBe('margin');
    expect(getAppIdForCollection('at.margin.note')).toBe('margin');
    expect(getAppIdForCollection('os.aether.docs.presentation')).toBe('aetherdocs');
    expect(getAppIdForCollection('io.kich.recipe.recipe')).toBe('kich');
    expect(getAppIdForCollection('exchange.recipe.recipe')).toBe('recipe');
    expect(getAppIdForCollection('buzz.bookhive.book')).toBe('bookhive');
    expect(getAppIdForCollection('social.grain.gallery')).toBe('grain');
    expect(getAppIdForCollection('pics.pixl.image')).toBe('pixl');
    expect(getAppIdForCollection('is.using.item')).toBe('uses-at');
    expect(getAppIdForCollection('app.lexidraw.scene')).toBe('lexidraw');
    expect(getAppIdForCollection('fm.leadsheet.sheet')).toBe('leadsheet');
    expect(getAppIdForCollection('at.brickster.creation')).toBe('brickster');
    expect(getAppIdForCollection('supply.skillz.skill')).toBe('skillz');
    expect(getAppIdForCollection('place.birds.sighting')).toBe('birdsplace');
    expect(getAppIdForCollection('blue.skymap.geo.map')).toBe('skymap');
    expect(getAppIdForCollection('space.opendeck.deck')).toBe('opendeck');
    expect(getAppIdForCollection('com.chive.recipe')).toBe('chiverecipes');
    expect(getAppIdForCollection('space.atbb.post')).toBe('atbb');
    expect(getAppIdForCollection('org.passingreads.book.note')).toBe('passingreads');
    expect(getAppIdForCollection('at.isnot.review')).toBe('isnot');
    expect(getAppIdForCollection('at.atmosynth.patch')).toBe('atmosynth');
    expect(getAppIdForCollection('link.pastesphere.snippet')).toBe('pastesphere');
    expect(getAppIdForCollection('site.standard.document')).toBe('standard');
    expect(getAppIdForCollection('place.stream.livestream')).toBe('streamplace');
    expect(getAppIdForCollection('app.bsky.feed.post')).toBe('bluesky');
    expect(getAppIdForCollection('app.atmobb.discussion.reply')).toBe('atmobb');
    expect(getAppIdForCollection('app.atmobb.discussion.thread')).toBe('atmobb');
    expect(getAppIdForCollection('pub.chive.eprint.submission')).toBe('chive');
    expect(getAppIdForCollection('app.photosky.collection')).toBe('zeens');
    expect(getAppIdForCollection('in.atmob.paste.document')).toBe('atmob');
    expect(getAppIdForCollection('in.atmob.paste.bundle')).toBe('atmob');
    expect(getAppIdForCollection('ma.tokono.byov.video')).toBe('tokono');
    expect(getAppIdForCollection('agency.portable.membership')).toBe('portable');
  });

  it('builds the atmob paste viewer URL from the record at-uri', () => {
    const uri = 'at://did:plc:abc/in.atmob.paste.document/3mrkqaspbni23';
    expect(
      resolveCardUrl({
        collection: 'in.atmob.paste.document',
        record: { title: 'note' },
        uri,
        rkey: '3mrkqaspbni23',
        authorDid: 'did:plc:abc',
      }),
    ).toBe(`https://atmob.in/?uri=${encodeURIComponent(uri)}`);
  });

  it('leaves tokono video and portable membership non-clickable', () => {
    expect(
      resolveCardUrl({
        collection: 'ma.tokono.byov.video',
        record: { title: 'Second' },
        uri: 'at://did:plc:abc/ma.tokono.byov.video/3leyt3khgce2y',
        rkey: '3leyt3khgce2y',
        authorDid: 'did:plc:abc',
      }),
    ).toBeNull();
    expect(
      resolveCardUrl({
        collection: 'agency.portable.membership',
        record: { role: 'fascinator' },
        uri: 'at://did:plc:abc/agency.portable.membership/xyz',
        rkey: 'xyz',
        authorDid: 'did:plc:abc',
      }),
    ).toBeNull();
  });

  it('links rpg.actor sprites and items to the player character page', () => {
    expect(getAppIdForCollection('actor.rpg.sprite')).toBe('rpgactor');
    expect(getAppIdForCollection('equipment.rpg.item')).toBe('rpgactor');
    expect(
      resolveCardUrl({
        collection: 'equipment.rpg.item',
        record: { item: 'magnifying_glass', title: 'Magnifying Glass' },
        uri: 'at://did:plc:abc/equipment.rpg.item/spotem-6',
        rkey: 'spotem-6',
        authorDid: 'did:plc:abc',
        authorHandle: 'alice.example.com',
      }),
    ).toBe('https://rpg.actor/alice.example.com');
    expect(
      resolveCardUrl({
        collection: 'actor.rpg.sprite',
        record: { frames: 12 },
        uri: 'at://did:plc:abc/actor.rpg.sprite/self',
        rkey: 'self',
        authorDid: 'did:plc:abc',
        authorHandle: 'alice.example.com',
      }),
    ).toBe('https://rpg.actor/alice.example.com');
  });

  it('falls back to the first two NSID segments for unknown apps', () => {
    expect(getAppIdForCollection('org.hyperboards.board')).toBe('org.hyperboards');
    expect(getAppIdForCollection('io.kich.recipe.dish')).toBe('io.kich');
  });

  it('returns the input when the NSID has fewer than two segments', () => {
    expect(getAppIdForCollection('unknown')).toBe('unknown');
  });
});

describe('resolveCardUrl', () => {
  const baseItem = {
    uri: 'at://did:plc:abc/sh.tangled.graph.repo/3kxyz',
    rkey: '3kxyz',
    authorDid: 'did:plc:abc',
    authorHandle: 'alice.test',
  };

  describe('tangled', () => {
    it('returns the per-repo URL when record.name is present and handle is known', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.graph.repo',
          record: { name: 'my-repo' },
        }),
      ).toBe('https://tangled.sh/alice.test/my-repo');
    });

    it('falls back to the tangled profile URL when record.name is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.graph.repo',
          record: {},
        }),
      ).toBe('https://tangled.sh/alice.test');
    });

    it('falls back to the profile by DID when the handle is unknown', () => {
      // tangled.sh resolves a DID path to the owner's profile, so a missing
      // handle no longer leaves the item without a link.
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.graph.repo',
          record: {},
          authorHandle: undefined,
        }),
      ).toBe('https://tangled.sh/did:plc:abc');
    });

    it('links a repo by its repo DID when the record carries one', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/sh.tangled.repo/aip-lite',
          rkey: 'aip-lite',
          collection: 'sh.tangled.repo',
          record: { knot: 'knot.example', repoDid: 'did:plc:repo1' },
          authorHandle: undefined,
        }),
      ).toBe('https://tangled.sh/did:plc:repo1');
    });

    it('links a repo by owner DID + slug when the handle is unknown', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/sh.tangled.repo/aip-lite',
          rkey: 'aip-lite',
          collection: 'sh.tangled.repo',
          record: { knot: 'knot.example' },
          authorHandle: undefined,
        }),
      ).toBe('https://tangled.sh/did:plc:abc/aip-lite');
    });

    it('links an org.tangled repo declaration by the repo DID it declares', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/org.tangled.repo.declaration/3mabc',
          rkey: '3mabc',
          collection: 'org.tangled.repo.declaration',
          record: { repo: 'did:plc:repo3', createdAt: '2026-10-31T15:57:27Z' },
        }),
      ).toBe('https://tangled.sh/did:plc:repo3');
    });

    it('falls back to the owner profile for a declaration without a repo DID', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/org.tangled.repo.declaration/3mabc',
          rkey: '3mabc',
          collection: 'org.tangled.repo.declaration',
          record: { createdAt: '2026-10-31T15:57:27Z' },
        }),
      ).toBe('https://tangled.sh/alice.test');
    });

    it("links a pull to its target repo's pulls page", () => {
      // A pull record carries no PR number, so the single PR is not
      // addressable; the target repo's pulls list is the closest real page.
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/sh.tangled.repo.pull/3mxat5u2vzo22',
          rkey: '3mxat5u2vzo22',
          collection: 'sh.tangled.repo.pull',
          record: {
            title: 'a WebAuthn verifier',
            target: { repo: 'did:plc:repo2', branch: 'main', repoDid: 'did:plc:repo2' },
          },
        }),
      ).toBe('https://tangled.sh/did:plc:repo2/pulls');
    });

    it('links a pull whose target repo is an at-uri', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/sh.tangled.repo.pull/3k1',
          rkey: '3k1',
          collection: 'sh.tangled.repo.pull',
          record: { title: 't', target: { repo: 'at://did:plc:owner/sh.tangled.repo/3kslug' } },
        }),
      ).toBe('https://tangled.sh/did:plc:owner/3kslug/pulls');
    });

    it("links an issue to its repo's issues page", () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/sh.tangled.repo.issue/3k2',
          rkey: '3k2',
          collection: 'sh.tangled.repo.issue',
          record: { title: 'bug', repo: 'at://did:plc:owner/sh.tangled.repo/3kslug' },
        }),
      ).toBe('https://tangled.sh/did:plc:owner/3kslug/issues');
    });

    it('links a pull whose repo reference sits at the top level', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/sh.tangled.repo.pull/3k3',
          rkey: '3k3',
          collection: 'sh.tangled.repo.pull',
          record: { title: 't', target: { branch: 'main' }, repoDid: 'did:plc:repo4' },
        }),
      ).toBe('https://tangled.sh/did:plc:repo4/pulls');
    });

    it('links a star to the starred repo', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.feed.star',
          record: {
            subject: 'at://did:plc:owner/sh.tangled.repo/3mgsngvjugg22',
            subjectDid: 'did:plc:repo3',
          },
        }),
      ).toBe('https://tangled.sh/did:plc:repo3');
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.feed.star',
          record: { subject: 'at://did:plc:owner/sh.tangled.repo/3mgsngvjugg22' },
        }),
      ).toBe('https://tangled.sh/did:plc:owner/3mgsngvjugg22');
    });

    it('uses the rkey as the repo slug for sh.tangled.repo when record.name is missing (new format)', () => {
      // Tangled's newer repo records omit `name` and use the slug as the rkey.
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/sh.tangled.repo/bsky-avatar',
          rkey: 'bsky-avatar',
          collection: 'sh.tangled.repo',
          record: { knot: 'knot1.tangled.sh', description: 'Dynamic avatar rotation' },
        }),
      ).toBe('https://tangled.sh/alice.test/bsky-avatar');
    });

    it('does not use the rkey as a repo slug for non-repo tangled collections', () => {
      // A feed.star rkey is a TID, not a repo slug — building /{handle}/{rkey}
      // would 404, so fall back to the profile URL.
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.feed.star',
          record: {},
        }),
      ).toBe('https://tangled.sh/alice.test');
    });
  });

  describe('userinput', () => {
    it('links a discussion to its page', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/app.userinput.discussion/3mxri3pzjal24',
          rkey: '3mxri3pzjal24',
          collection: 'app.userinput.discussion',
          record: { body: 'Let users pick a CDN' },
        }),
      ).toBe('https://userinput.app/d/did:plc:abc/3mxri3pzjal24');
    });

    it('links a reply to the discussion it belongs to', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/app.userinput.reply/3mxutb6fsg324',
          rkey: '3mxutb6fsg324',
          collection: 'app.userinput.reply',
          record: {
            body: 'no other examples',
            subject: { uri: 'at://did:plc:owner/app.userinput.discussion/3mxrfi', cid: 'c' },
          },
        }),
      ).toBe('https://userinput.app/d/did:plc:owner/3mxrfi');
    });
  });

  describe('userinput reply subject', () => {
    it('does not build a discussion link from a non-discussion subject', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/app.userinput.reply/3k',
          rkey: '3k',
          collection: 'app.userinput.reply',
          record: { subject: { uri: 'at://did:plc:owner/app.userinput.reply/3kparent' } },
        }),
      ).toBeNull();
    });
  });

  describe('bookhive', () => {
    // A book log links to the book's page, not the reader's profile.
    it("links a book to its page by the record's hiveId", () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/buzz.bookhive.book/3my2uok57h2c4',
          rkey: '3my2uok57h2c4',
          collection: 'buzz.bookhive.book',
          record: { title: 'Orgulho e Preconceito', hiveId: 'bk_rckc5UpmZmJHgUnOzSLR' },
        }),
      ).toBe('https://bookhive.buzz/books/bk_rckc5UpmZmJHgUnOzSLR');
    });

    it('accepts the url-safe characters a book id can contain', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/buzz.bookhive.book/3k',
          rkey: '3k',
          collection: 'buzz.bookhive.book',
          record: { title: 'x', hiveId: 'bk_aB3-x_Yz' },
        }),
      ).toBe('https://bookhive.buzz/books/bk_aB3-x_Yz');
    });

    it('ignores a hiveId that is not a book id', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/buzz.bookhive.book/3k',
          rkey: '3k',
          collection: 'buzz.bookhive.book',
          record: { title: 'x', hiveId: '../../evil' },
        }),
      ).toBe('https://bookhive.buzz/profile/alice.test');
    });
  });

  describe('kipclip / community.lexicon.bookmarks', () => {
    it('returns record.subject (the bookmarked URL) as the per-item URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'com.kipclip.bookmark',
          record: { subject: 'https://example.com/article' },
        }),
      ).toBe('https://example.com/article');
    });

    it('falls back to the kipclip profile URL when subject is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'community.lexicon.bookmarks.bookmark',
          record: {},
        }),
      ).toBe('https://kipclip.com/alice.test');
    });
  });

  describe('margin bookmark', () => {
    it('returns record.source as the per-item URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.margin.bookmark',
          record: { source: 'https://example.com/page' },
        }),
      ).toBe('https://example.com/page');
    });

    it('returns null when source is missing (card itself renders nothing)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.margin.bookmark',
          record: {},
        }),
      ).toBeNull();
    });
  });

  describe('margin annotation', () => {
    it('returns record.target.source as the per-item URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.margin.annotation',
          record: { target: { source: 'https://example.com/article' }, body: 'note' },
        }),
      ).toBe('https://example.com/article');
    });

    it('falls back to the margin app URL when target.source is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.margin.annotation',
          record: { body: 'note' },
        }),
      ).toBe('https://margin.at');
    });
  });

  describe('margin note', () => {
    it('returns record.target.source (the annotated page) as the per-item URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.margin.note',
          record: {
            target: { source: 'https://karlbode.com/article' },
            body: { value: 'a note', format: 'text/plain' },
          },
        }),
      ).toBe('https://karlbode.com/article');
    });

    it('falls back to the margin app URL when target.source is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.margin.note',
          record: { body: { value: 'a note' } },
        }),
      ).toBe('https://margin.at');
    });
  });

  describe('kich recipe', () => {
    it('links to the Kich recipe page by rkey, not record.url (import source)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'io.kich.recipe.recipe',
          uri: 'at://did:plc:abc/io.kich.recipe.recipe/3ml4zymkkx2do',
          rkey: '3ml4zymkkx2do',
          record: { name: 'Mountain Fog Lemonade', url: 'https://youtube.com/watch?v=x' },
        }),
      ).toBe('https://kich.io/recipes/3ml4zymkkx2do');
    });
  });

  describe('profile-of-the-day queue onboards (2026-09-28)', () => {
    it('links a Lexidraw scene to its shared viewer by did + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'app.lexidraw.scene',
          uri: 'at://did:plc:abc/app.lexidraw.scene/3mscnd7uanq2x',
          rkey: '3mscnd7uanq2x',
          record: { name: 'The Data Model' },
        }),
      ).toBe('https://lexidraw.app/s/did%3Aplc%3Aabc/3mscnd7uanq2x');
    });

    it('links a Leadsheet sheet to its sheet page by did + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'fm.leadsheet.sheet',
          uri: 'at://did:plc:abc/fm.leadsheet.sheet/3mwe53h3pf4bq',
          rkey: '3mwe53h3pf4bq',
          record: { title: 'You Are A Tourist' },
        }),
      ).toBe('https://leadsheet.fm/sheet/did%3Aplc%3Aabc/3mwe53h3pf4bq');
    });

    it('links a Brickster creation to its viewer by did + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.brickster.creation',
          uri: 'at://did:plc:abc/at.brickster.creation/3msir75a37j2s',
          rkey: '3msir75a37j2s',
          record: { title: 'Treehouse', status: 'published' },
        }),
      ).toBe('https://brickster.at/c/did%3Aplc%3Aabc/3msir75a37j2s');
    });
  });

  describe('profile-of-the-day queue onboards (2026-10-06)', () => {
    it('links a skillz.supply skill to its skill page by did + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'supply.skillz.skill',
          uri: 'at://did:plc:abc/supply.skillz.skill/3musflzhjfy2g',
          rkey: '3musflzhjfy2g',
          record: { name: 'Bluesky Roast', slug: 'roast-my-bluesky' },
        }),
      ).toBe('https://skillz.supply/skills/did%3Aplc%3Aabc/3musflzhjfy2g');
    });

    it('links a birds.place sighting to its sighting page by did + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'place.birds.sighting',
          uri: 'at://did:plc:abc/place.birds.sighting/3msyqklnv3j27',
          rkey: '3msyqklnv3j27',
          record: { species: 'Whooper Swan', count: 2 },
        }),
      ).toBe('https://birds.place/u/did%3Aplc%3Aabc/3msyqklnv3j27');
    });

    it('links a Skymap map to its map page by did + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'blue.skymap.geo.map',
          uri: 'at://did:plc:abc/blue.skymap.geo.map/3lrgylhlfpt2o',
          rkey: '3lrgylhlfpt2o',
          record: { title: 'My gran Canaria', features: [] },
        }),
      ).toBe('https://skymap.blue/users/did%3Aplc%3Aabc/maps/3lrgylhlfpt2o');
    });
  });

  describe('profile-of-the-day queue onboards (2026-10-20)', () => {
    it('links an OpenDeck deck to its deck page by handle + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'space.opendeck.deck',
          uri: 'at://did:plc:abc/space.opendeck.deck/3mw6u2semba26',
          rkey: '3mw6u2semba26',
          record: { title: 'Survival vocabulary', sourceLang: 'en', targetLang: 'fr' },
        }),
      ).toBe(`https://opendeck.space/decks/${baseItem.authorHandle}/3mw6u2semba26`);
    });

    it('links a Chive Recipes recipe to the Chive Recipes page, not the imported source URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'com.chive.recipe',
          uri: 'at://did:plc:abc/com.chive.recipe/3mwa3nu2r6n25',
          rkey: '3mwa3nu2r6n25',
          record: { name: 'Crispy Gnocchi', source: 'https://cooking.nytimes.com/recipes/1' },
        }),
      ).toBe(`https://chive.pages.dev/recipe/${baseItem.authorHandle}/3mwa3nu2r6n25`);
    });

    it('renders an atBB post non-clickable (no per-record page)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'space.atbb.post',
          uri: 'at://did:plc:abc/space.atbb.post/3mfsczqtgvs2z',
          rkey: '3mfsczqtgvs2z',
          record: { text: 'Looking great' },
        }),
      ).toBeNull();
    });

    it('links a PassingReads note to the book page of the registration it references', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'org.passingreads.book.note',
          uri: 'at://did:plc:abc/org.passingreads.book.note/3mvfrchk52z2b',
          rkey: '3mvfrchk52z2b',
          record: {
            note: 'First French book',
            book: {
              uri: 'at://did:plc:abc/org.passingreads.book.registration/4ahdqwch6j1we614jx3bh36m0t',
              cid: 'bafy',
            },
          },
        }),
      ).toBe('https://www.passingreads.org/books/4ahdqwch6j1we614jx3bh36m0t');
    });

    it('falls back to the PassingReads profile when a note has no book reference', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'org.passingreads.book.note',
          uri: 'at://did:plc:abc/org.passingreads.book.note/3mvfrchk52z2b',
          rkey: '3mvfrchk52z2b',
          record: { note: 'Orphan note' },
        }),
      ).toBe(`https://www.passingreads.org/profiles/${baseItem.authorHandle}`);
    });

    it('links an is/not review to its review page by did + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.isnot.review',
          uri: 'at://did:plc:abc/at.isnot.review/3mvt5ifz2mc2c',
          rkey: '3mvt5ifz2mc2c',
          record: { subject: { title: 'Time Flies', type: 'video-game' }, tags: [] },
        }),
      ).toBe('https://isnot.at/reviews/did%3Aplc%3Aabc/3mvt5ifz2mc2c');
    });

    it('links an Atmosynth patch to its patch page by rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'at.atmosynth.patch',
          uri: 'at://did:plc:abc/at.atmosynth.patch/3mvj4y42gc32y',
          rkey: '3mvj4y42gc32y',
          record: { name: 'A Sample Drum Groove', types: ['Percussion'] },
        }),
      ).toBe('https://atmosynth.at/patch/3mvj4y42gc32y');
    });
  });

  describe('recipe.exchange recipe', () => {
    it('links to the recipe.exchange page by rkey, not attribution.url (source)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'exchange.recipe.recipe',
          uri: 'at://did:plc:abc/exchange.recipe.recipe/01JGBGH49C2EH1564TNWZREANW',
          rkey: '01JGBGH49C2EH1564TNWZREANW',
          record: {
            name: 'Stovetop Popcorn',
            attribution: { url: 'https://moll.dev/notes/popcorn-recipe/' },
          },
        }),
      ).toBe('https://recipe.exchange/recipes/01JGBGH49C2EH1564TNWZREANW');
    });
  });

  describe('aether docs presentation', () => {
    it('falls back to the author Aether OS space (no public per-record viewer)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'os.aether.docs.presentation',
          uri: 'at://did:plc:abc/os.aether.docs.presentation/3mgdzgxhr6k2r',
          rkey: '3mgdzgxhr6k2r',
          record: { title: 'The AT Protocol' },
        }),
      ).toBe('https://aetheros.computer/alice.test');
    });
  });

  describe('community-calendar rsvp', () => {
    it('parses record.subject.uri into the atmo.rsvp event URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'community.lexicon.calendar.rsvp',
          record: {
            subject: { uri: 'at://did:plc:eventowner/community.lexicon.calendar.event/3k1abc' },
            status: 'community.lexicon.calendar.rsvp#going',
          },
        }),
      ).toBe('https://atmo.rsvp/p/did:plc:eventowner/e/3k1abc');
    });

    it('returns null when the subject uri is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'community.lexicon.calendar.rsvp',
          record: { status: 'going' },
        }),
      ).toBeNull();
    });
  });

  describe('community-calendar event', () => {
    it('builds the per-event atmo.rsvp URL from the item uri', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:eventowner/community.lexicon.calendar.event/3k1abc',
          rkey: '3k1abc',
          authorDid: 'did:plc:eventowner',
          collection: 'community.lexicon.calendar.event',
          record: { name: 'Conf' },
        }),
      ).toBe('https://atmo.rsvp/p/did:plc:eventowner/e/3k1abc');
    });
  });

  describe('atmo.rsvp event', () => {
    it('builds the per-event URL from the item uri', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:eventowner/quest.atmo.event/3mmwfrca77o25',
          rkey: '3mmwfrca77o25',
          authorDid: 'did:plc:eventowner',
          collection: 'quest.atmo.event',
          record: { name: 'Test Event' },
        }),
      ).toBe('https://atmo.rsvp/p/did:plc:eventowner/e/3mmwfrca77o25');
    });
  });

  describe('atmo.rsvp checkin', () => {
    it('parses record.event into the atmo.rsvp event URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'quest.atmo.checkin',
          record: {
            event: 'at://did:plc:eventowner/quest.atmo.event/3mmwfrca77o25',
            checkedInAt: '2026-05-31T14:56:30Z',
          },
        }),
      ).toBe('https://atmo.rsvp/p/did:plc:eventowner/e/3mmwfrca77o25');
    });

    it('returns null when the event reference is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'quest.atmo.checkin',
          record: { checkedInAt: '2026-05-31T14:56:30Z' },
        }),
      ).toBeNull();
    });
  });

  describe('dropanchor', () => {
    it('maps app.dropanchor.checkin to the dropanchor app', () => {
      expect(getAppIdForCollection('app.dropanchor.checkin')).toBe('dropanchor');
    });

    it('links a check-in to /checkin/{rkey} using its own rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/app.dropanchor.checkin/3mgzw2gt5uu23',
          rkey: '3mgzw2gt5uu23',
          collection: 'app.dropanchor.checkin',
          record: {
            text: 'Nice session!',
            address: { name: 'Revolt Bouldering Gym' },
          },
        }),
      ).toBe('https://dropanchor.app/checkin/3mgzw2gt5uu23');
    });
  });

  describe('askeverything', () => {
    it('maps app.askeverything.feed.answer to the askeverything app', () => {
      expect(getAppIdForCollection('app.askeverything.feed.answer')).toBe('askeverything');
    });

    it('links an answer to the author profile (no per-item URL, internal ids)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'app.askeverything.feed.answer',
          record: { text: 'Both. Both is good.' },
        }),
      ).toBe('https://askeverything.app/profile/alice.test');
    });
  });

  describe('greengale', () => {
    it('maps app.greengale.blog.entry to the greengale app', () => {
      expect(getAppIdForCollection('app.greengale.blog.entry')).toBe('greengale');
    });

    it('links a blog entry to /{handle}/{rkey}', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'app.greengale.blog.entry',
          rkey: '3magbwklnr22t',
          record: { title: 'An AI skeptic developer journey', visibility: 'public' },
        }),
      ).toBe('https://greengale.app/alice.test/3magbwklnr22t');
    });
  });

  describe('kut', () => {
    it('maps social.kut.community.membership to the kut app', () => {
      expect(getAppIdForCollection('social.kut.community.membership')).toBe('kut');
    });

    it('links a membership to the joined community from community.uri (string)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'social.kut.community.membership',
          record: {
            community:
              'at://did:plc:w7xvpie7buv7ozh53tlkdny7/social.kut.community.profile/kut-social',
          },
        }),
      ).toBe('https://kut.social/community/kut-social');
    });

    it('falls back to the kut homepage when community.uri is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'social.kut.community.membership',
          record: {},
        }),
      ).toBe('https://kut.social');
    });
  });

  describe('atmoBB forum', () => {
    it('links a discussion reply to its parent thread page from record.thread.uri', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'app.atmobb.discussion.reply',
          record: {
            thread: {
              uri: 'at://did:plc:threadowner/app.atmobb.discussion.thread/3mq24yxouok2n',
            },
            body: [{ $type: 'app.atmobb.richtext.block#text', text: 'Wuuuuuuurd' }],
          },
        }),
      ).toBe('https://atmobb.app/t/did:plc:threadowner/3mq24yxouok2n');
    });

    it('returns null for a reply when the thread uri is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'app.atmobb.discussion.reply',
          record: { body: [{ $type: 'app.atmobb.richtext.block#text', text: 'hi' }] },
        }),
      ).toBeNull();
    });

    it('links a discussion thread to its own page from the item uri', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:threadowner/app.atmobb.discussion.thread/3mq24yxouok2n',
          rkey: '3mq24yxouok2n',
          authorDid: 'did:plc:threadowner',
          collection: 'app.atmobb.discussion.thread',
          record: { title: 'first topic', body: [] },
        }),
      ).toBe('https://atmobb.app/t/did:plc:threadowner/3mq24yxouok2n');
    });
  });

  describe('Chive eprints', () => {
    it('builds the URI-encoded at-uri path Chive expects', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:34mbm5v3umztwvvgnttvcz6e/pub.chive.eprint.submission/3mhedkrrm7w2p',
          rkey: '3mhedkrrm7w2p',
          authorDid: 'did:plc:34mbm5v3umztwvvgnttvcz6e',
          collection: 'pub.chive.eprint.submission',
          record: { title: 'Generating event descriptions', authors: [] },
        }),
      ).toBe(
        'https://chive.pub/eprints/at%3A%2F%2Fdid%3Aplc%3A34mbm5v3umztwvvgnttvcz6e%2Fpub.chive.eprint.submission%2F3mhedkrrm7w2p',
      );
    });
  });

  describe('Zeens collections', () => {
    it('builds the canonical handle-based collection URL', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:xt6g4fytvnnby2k2i3ocyu6w/app.photosky.collection/3mrqcieniro2j',
          rkey: '3mrqcieniro2j',
          authorDid: 'did:plc:xt6g4fytvnnby2k2i3ocyu6w',
          authorHandle: 'helene-cook.eu',
          collection: 'app.photosky.collection',
          record: { title: 'Japan nights', visibility: 'public' },
        }),
      ).toBe('https://zeens.app/profile/helene-cook.eu/collections/3mrqcieniro2j');
    });
  });

  describe('standard documents (generic-card siteUrl path)', () => {
    it('joins siteUrl and path when both are present', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'site.standard.document',
          record: {
            siteUrl: 'https://example.com',
            path: '/posts/hello',
          },
        }),
      ).toBe('https://example.com/posts/hello');
    });

    it('returns just siteUrl when path is missing', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'site.standard.document',
          record: { siteUrl: 'https://example.com' },
        }),
      ).toBe('https://example.com');
    });
  });

  describe('generic record.url fallback', () => {
    it('uses record.url when present and no app-specific rule fires', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'org.hyperboards.board',
          record: { url: 'https://hyperboards.example/board/1' },
        }),
      ).toBe('https://hyperboards.example/board/1');
    });
  });

  describe('pattern-based fallbacks (whitewind / frontpage / pastesphere / etc.)', () => {
    it('whitewind: handle + rkey pattern', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/com.whtwnd.blog.entry/3kentry',
          rkey: '3kentry',
          collection: 'com.whtwnd.blog.entry',
          record: {},
        }),
      ).toBe('https://whtwnd.com/alice.test/3kentry');
    });

    it('frontpage: did + rkey pattern', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:abc/fyi.unravel.frontpage.post/3kpost',
          rkey: '3kpost',
          collection: 'fyi.unravel.frontpage.post',
          record: {},
        }),
      ).toBe('https://frontpage.fyi/post/did%3Aplc%3Aabc/3kpost');
    });

    it('pastesphere: handle + rkey', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'link.pastesphere.snippet',
          rkey: '3ksnip',
          record: {},
        }),
      ).toBe('https://pastesphere.link/user/alice.test/snippet/3ksnip');
    });

    it('grain: did + rkey gallery pattern', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'social.grain.gallery',
          uri: 'at://did:plc:abc/social.grain.gallery/3kgal',
          rkey: '3kgal',
          record: {},
        }),
      ).toBe('https://grain.social/profile/did%3Aplc%3Aabc/gallery/3kgal');
    });

    it('bookhive: handle profile fallback (no per-item URL)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'buzz.bookhive.book',
          record: {},
        }),
      ).toBe('https://bookhive.buzz/profile/alice.test');
    });

    it('asq question: did + rkey pattern', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'fyi.asq.question',
          uri: 'at://did:plc:abc/fyi.asq.question/3kq',
          rkey: '3kq',
          record: {},
        }),
      ).toBe('https://asq.fyi/q/did%3Aplc%3Aabc/3kq');
    });

    it('passports: handle profile fallback (no per-item URL)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'social.passports.travel.leg',
          record: {},
        }),
      ).toBe('https://passports.social/profile/alice.test');
    });

    it('leaflet document: rkey-only pattern', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'pub.leaflet.document',
          uri: 'at://did:plc:abc/pub.leaflet.document/3mbfhk3bi2c2j',
          rkey: '3mbfhk3bi2c2j',
          record: {},
        }),
      ).toBe('https://leaflet.pub/3mbfhk3bi2c2j');
    });

    it('leaflet comment: rkey-only pattern (same shape as document)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'pub.leaflet.comment',
          uri: 'at://did:plc:abc/pub.leaflet.comment/3mmsrvz3rtc2d',
          rkey: '3mmsrvz3rtc2d',
          record: {},
        }),
      ).toBe('https://leaflet.pub/3mmsrvz3rtc2d');
    });

    it('atcr repo.page: handle + rkey (repository name) pattern', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'io.atcr.repo.page',
          uri: 'at://did:plc:abc/io.atcr.repo.page/relay',
          rkey: 'relay',
          record: {},
        }),
      ).toBe('https://atcr.io/r/alice.test/relay');
    });
  });

  describe('getAppIdForCollection: newly added prefixes', () => {
    it('maps social.passports.* and fyi.asq.*', () => {
      expect(getAppIdForCollection('social.passports.travel.leg')).toBe('passports');
      expect(getAppIdForCollection('social.passports.fiftyStates.visit')).toBe('passports');
      expect(getAppIdForCollection('fyi.asq.question')).toBe('asq');
      expect(getAppIdForCollection('fyi.asq.answer')).toBe('asq');
    });

    it('maps pub.leaflet.* to leaflet', () => {
      expect(getAppIdForCollection('pub.leaflet.document')).toBe('leaflet');
      expect(getAppIdForCollection('pub.leaflet.comment')).toBe('leaflet');
    });

    it('maps quest.atmo.* to atmorsvp and community.opensocial.* to opensocial', () => {
      expect(getAppIdForCollection('quest.atmo.event')).toBe('atmorsvp');
      expect(getAppIdForCollection('quest.atmo.checkin')).toBe('atmorsvp');
      expect(getAppIdForCollection('community.opensocial.membership')).toBe('opensocial');
    });

    it('maps is.kevara.* to kevara', () => {
      expect(getAppIdForCollection('is.kevara.directory.speaker')).toBe('kevara');
    });

    it('maps io.atcr.* to atcr', () => {
      expect(getAppIdForCollection('io.atcr.repo.page')).toBe('atcr');
      expect(getAppIdForCollection('io.atcr.manifest')).toBe('atcr');
    });

    it('maps batch-onboarded app prefixes to their app ids', () => {
      expect(getAppIdForCollection('app.mcp.server')).toBe('mcp');
      expect(getAppIdForCollection('app.userinput.discussion')).toBe('userinput');
      expect(getAppIdForCollection('community.lexicon.badge.award')).toBe('badges');
      expect(getAppIdForCollection('dev.atvouch.graph.vouch')).toBe('atvouch');
      expect(getAppIdForCollection('li.plonk.paste')).toBe('plonk');
      expect(getAppIdForCollection('tech.waow.doodl.drawing')).toBe('waow');
      expect(getAppIdForCollection('tech.waow.slides.deck')).toBe('waow');
      expect(getAppIdForCollection('wiki.lichen.note')).toBe('lichen');
      expect(getAppIdForCollection('stream.thought.blip')).toBe('streamthought');
    });
  });

  describe('tangled slug validation (regression: sifa-web#1071/#1072)', () => {
    it('falls back to profile URL when record.name contains whitespace', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.graph.repo',
          record: { name: 'atproto-snake azurite othername' },
        }),
      ).toBe('https://tangled.sh/alice.test');
    });

    it('falls back to profile URL when record.name contains a slash', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.graph.repo',
          record: { name: 'foo/bar' },
        }),
      ).toBe('https://tangled.sh/alice.test');
    });

    it('falls back to profile URL when record.name has URL-encodable chars', () => {
      for (const bad of ['foo?bar', 'foo#bar', 'foo%20bar']) {
        expect(
          resolveCardUrl({
            ...baseItem,
            collection: 'sh.tangled.graph.repo',
            record: { name: bad },
          }),
        ).toBe('https://tangled.sh/alice.test');
      }
    });

    it('accepts valid slugs with dots, dashes, and underscores', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'sh.tangled.graph.repo',
          record: { name: 'my.repo_name-1' },
        }),
      ).toBe('https://tangled.sh/alice.test/my.repo_name-1');
    });
  });

  describe('bluesky collection-aware URLs (regression: sifa-web#1070/#1073)', () => {
    const blueskyBase = {
      uri: 'at://did:plc:abc/app.bsky.feed.post/3kpost',
      rkey: '3kpost',
      authorDid: 'did:plc:abc',
      authorHandle: 'alice.test',
    };

    it('emits per-post URL for app.bsky.feed.post', () => {
      expect(
        resolveCardUrl({
          ...blueskyBase,
          collection: 'app.bsky.feed.post',
          record: {},
        }),
      ).toBe('https://bsky.app/profile/alice.test/post/3kpost');
    });

    it('falls back to profile URL for app.bsky.actor.status (rkey=self would 404)', () => {
      const url = resolveCardUrl({
        ...blueskyBase,
        collection: 'app.bsky.actor.status',
        rkey: 'self',
        record: {},
      });
      expect(url).toBe('https://bsky.app/profile/alice.test');
      expect(url).not.toContain('/post/');
    });

    it('falls back to profile URL for app.bsky.graph.cancellation', () => {
      const url = resolveCardUrl({
        ...blueskyBase,
        collection: 'app.bsky.graph.cancellation',
        rkey: '3mbfqik7dy42s',
        record: {},
      });
      expect(url).toBe('https://bsky.app/profile/alice.test');
      expect(url).not.toContain('/post/');
    });

    it('falls back to profile URL for every non-feed.post app.bsky.* collection', () => {
      const collections = [
        'app.bsky.feed.generator',
        'app.bsky.graph.list',
        'app.bsky.actor.profile',
        'app.bsky.graph.starterpack',
        'app.bsky.feed.like',
        'app.bsky.graph.follow',
      ];
      for (const collection of collections) {
        const url = resolveCardUrl({ ...blueskyBase, collection, record: {} });
        expect(url, `should not emit /post/ for ${collection}`).toBe(
          'https://bsky.app/profile/alice.test',
        );
      }
    });

    it('reproduces the 3 broken URLs from sifa-web#1070 and confirms they no longer 404', () => {
      const cases = [
        {
          collection: 'app.bsky.graph.cancellation',
          authorHandle: 'eti.tf',
          rkey: '3mbfqik7dy42s',
          shouldNotMatch: 'https://bsky.app/profile/eti.tf/post/3mbfqik7dy42s',
        },
        {
          collection: 'app.bsky.actor.status',
          authorHandle: 'harry.eurosky.social',
          rkey: 'self',
          shouldNotMatch: 'https://bsky.app/profile/harry.eurosky.social/post/self',
        },
        {
          collection: 'app.bsky.actor.status',
          authorHandle: 'roelworp.nl',
          rkey: 'self',
          shouldNotMatch: 'https://bsky.app/profile/roelworp.nl/post/self',
        },
      ];
      for (const c of cases) {
        const url = resolveCardUrl({
          collection: c.collection,
          authorHandle: c.authorHandle,
          rkey: c.rkey,
          uri: `at://did:plc:x/${c.collection}/${c.rkey}`,
          authorDid: 'did:plc:x',
          record: {},
        });
        expect(url).not.toBe(c.shouldNotMatch);
      }
    });
  });

  describe('atstore reviews', () => {
    const atstoreBase = {
      uri: 'at://did:plc:reviewer/fyi.atstore.listing.review/3kxyz',
      rkey: '3kxyz',
      authorDid: 'did:plc:reviewer',
      authorHandle: 'alice.test',
    };

    it('deep-links to the per-product page when listingMeta.slug is enriched', () => {
      expect(
        resolveCardUrl({
          ...atstoreBase,
          collection: 'fyi.atstore.listing.review',
          record: {
            text: 'great app',
            rating: 5,
            subject: 'at://did:plc:owner/fyi.atstore.listing.detail/3lmn',
            listingMeta: { slug: 'graze' },
          },
        }),
      ).toBe('https://atstore.fyi/products/graze');
    });

    it('falls back to https://atstore.fyi when listingMeta is missing', () => {
      expect(
        resolveCardUrl({
          ...atstoreBase,
          collection: 'fyi.atstore.listing.review',
          record: {
            text: 'great app',
            rating: 5,
            subject: 'at://did:plc:owner/fyi.atstore.listing.detail/3lmn',
          },
        }),
      ).toBe('https://atstore.fyi');
    });

    it('falls back to https://atstore.fyi when listingMeta.slug is empty', () => {
      expect(
        resolveCardUrl({
          ...atstoreBase,
          collection: 'fyi.atstore.listing.review',
          record: {
            listingMeta: { slug: '   ' },
          },
        }),
      ).toBe('https://atstore.fyi');
    });

    it('URI-encodes slugs that contain special characters', () => {
      expect(
        resolveCardUrl({
          ...atstoreBase,
          collection: 'fyi.atstore.listing.review',
          record: { listingMeta: { slug: 'my app/v2' } },
        }),
      ).toBe('https://atstore.fyi/products/my%20app%2Fv2');
    });

    it('never returns the legacy /@{handle} URL (regression: profile-page 404)', () => {
      const url = resolveCardUrl({
        ...atstoreBase,
        collection: 'fyi.atstore.listing.review',
        record: {},
      });
      expect(url).not.toContain('/@');
    });
  });

  describe('crate', () => {
    const crateBase = {
      uri: 'at://did:plc:maker/social.crate.content/3mmxmfhdhj52d',
      rkey: '3mmxmfhdhj52d',
      authorDid: 'did:plc:maker',
      authorHandle: 'brittany.test',
    };

    it('content: links to record.canonicalUrl (the published location)', () => {
      expect(
        resolveCardUrl({
          ...crateBase,
          collection: 'social.crate.content',
          record: {
            title: 'Ardan Labs Podcast',
            kind: 'podcast',
            canonicalUrl: 'https://www.youtube.com/embed/omXniEB22Js',
          },
        }),
      ).toBe('https://www.youtube.com/embed/omXniEB22Js');
    });

    it('content: returns null when canonicalUrl is missing (non-clickable)', () => {
      expect(
        resolveCardUrl({
          ...crateBase,
          collection: 'social.crate.content',
          record: { title: 'Untitled', kind: 'article' },
        }),
      ).toBeNull();
    });

    it('content: returns null when canonicalUrl is blank', () => {
      expect(
        resolveCardUrl({
          ...crateBase,
          collection: 'social.crate.content',
          record: { canonicalUrl: '   ' },
        }),
      ).toBeNull();
    });

    it('note: returns null — Crate has no public per-record viewer', () => {
      expect(
        resolveCardUrl({
          ...crateBase,
          uri: 'at://did:plc:maker/social.crate.note/3mloptefjc32q',
          rkey: '3mloptefjc32q',
          collection: 'social.crate.note',
          record: { title: 'Kubernetes', slug: 'kubernetes', body: '## Overview' },
        }),
      ).toBeNull();
    });

    it('getAppIdForCollection maps social.crate.* to crate', () => {
      expect(getAppIdForCollection('social.crate.content')).toBe('crate');
      expect(getAppIdForCollection('social.crate.note')).toBe('crate');
    });
  });

  describe('uses-at', () => {
    it('item: links to the author uses.at page, never the owner-only editor route', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:willow/is.using.item/3msm5lkt4vg2u',
          rkey: '3msm5lkt4vg2u',
          authorDid: 'did:plc:willow',
          authorHandle: 'willow.test',
          collection: 'is.using.item',
          record: { name: 'Zen Browser', status: 'using', createdAt: '2026-08-08T22:46:07.964Z' },
        }),
      ).toBe('https://uses.at/p/willow.test');
    });
  });

  describe('pixl', () => {
    it('image: returns null — pixl.pics is auth-gated with no public per-record viewer', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:willow/pics.pixl.image/3msm5lkt4vg2u',
          rkey: '3msm5lkt4vg2u',
          authorDid: 'did:plc:willow',
          collection: 'pics.pixl.image',
          record: { alt: '', createdAt: '2026-08-08T22:46:07.964Z' },
        }),
      ).toBeNull();
    });
  });

  describe('guestbook', () => {
    it('entry: returns null — self-hosted widget has no public per-record viewer', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          uri: 'at://did:plc:signer/dev.baileytownsend.guestbook.entry/3mhw254fee52f',
          rkey: '3mhw254fee52f',
          authorDid: 'did:plc:signer',
          collection: 'dev.baileytownsend.guestbook.entry',
          record: { text: 'great to meet you!', subject: 'did:plc:owner' },
        }),
      ).toBeNull();
    });

    it('getAppIdForCollection maps dev.baileytownsend.guestbook.* to guestbook', () => {
      expect(getAppIdForCollection('dev.baileytownsend.guestbook.entry')).toBe('guestbook');
    });
  });

  describe('unsupported / unclickable collections', () => {
    it('returns null for picosky (no URL pattern registered)', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'social.psky.feed.post',
          record: {},
        }),
      ).toBeNull();
    });

    it('returns null for unknown app prefixes with no registered patterns', () => {
      expect(
        resolveCardUrl({
          ...baseItem,
          collection: 'com.example.unknown.thing',
          record: {},
        }),
      ).toBeNull();
    });
  });
});
