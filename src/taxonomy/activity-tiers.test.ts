import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import rawTaxonomy from './activity-tiers.json' with { type: 'json' };
import {
  ACTIVITY_TIERS,
  getActivityTaxonomyVersion,
  getActivityTier,
  getLexiconEntry,
  getTierMeta,
} from './activity-tiers.js';

describe('activity-tiers.json', () => {
  it('matches the taxonomy shape', () => {
    const tierMetaSchema = z.object({
      label: z.string().nullable(),
      description: z.string(),
      shownOnPublicProfile: z.boolean(),
    });
    const lexiconEntrySchema = z.object({
      tier: z.enum(['creation', 'action', 'filtered']),
      app: z.string().optional(),
      notes: z.string().optional(),
    });
    const taxonomySchema = z.object({
      version: z.string(),
      updated: z.string(),
      tiers: z.object({
        creation: tierMetaSchema,
        action: tierMetaSchema,
        filtered: tierMetaSchema,
      }),
      lexicons: z.record(z.string(), lexiconEntrySchema),
    });
    expect(taxonomySchema.safeParse(rawTaxonomy).error).toBeUndefined();
  });

  it('exposes only the taxonomy fields (no $schema)', () => {
    expect(Object.keys(ACTIVITY_TIERS).sort()).toEqual(['lexicons', 'tiers', 'updated', 'version']);
  });
});

describe('activity-tiers module', () => {
  // activity-tiers.ts is imported by client code; importing zod there ships all of zod.
  it('does not import zod', () => {
    const source = readFileSync(new URL('./activity-tiers.ts', import.meta.url), 'utf-8');
    expect(source).not.toMatch(/from 'zod'/);
  });
});

describe('getActivityTier', () => {
  it('returns "creation" for a known creation NSID', () => {
    expect(getActivityTier('app.bsky.feed.post')).toBe('creation');
    // Pixl photos are creation-tier (scanned by the pixl app, must not be filtered).
    expect(getActivityTier('pics.pixl.image')).toBe('creation');
    // uses.at items are announced tools; the profile record is never activity.
    expect(getActivityTier('is.using.item')).toBe('creation');
    expect(getActivityTier('is.using.profile')).toBe('filtered');
    // Tangled repos in the org.tangled namespace (repo has its own DID).
    expect(getActivityTier('org.tangled.repo.declaration')).toBe('creation');
    // Dropanchor check-ins are authored location entries.
    expect(getActivityTier('app.dropanchor.checkin')).toBe('creation');
    // Ask Everything answers are authored responses to community questions.
    expect(getActivityTier('app.askeverything.feed.answer')).toBe('creation');
    // GreenGale blog posts are authored articles.
    expect(getActivityTier('app.greengale.blog.entry')).toBe('creation');
    // Kut community memberships are commitments (like Colibri/OpenSocial).
    expect(getActivityTier('social.kut.community.membership')).toBe('creation');
    // Profile-of-the-day audit onboards.
    expect(getActivityTier('in.atmob.paste.document')).toBe('creation');
    expect(getActivityTier('in.atmob.paste.bundle')).toBe('creation');
    expect(getActivityTier('ma.tokono.byov.video')).toBe('creation');
    expect(getActivityTier('agency.portable.membership')).toBe('creation');
    // rpg.actor: the player's character sprite and the items they accepted.
    expect(getActivityTier('actor.rpg.sprite')).toBe('creation');
    expect(getActivityTier('equipment.rpg.item')).toBe('creation');
    // 2026-09-28 profile-of-the-day queue onboards.
    expect(getActivityTier('app.lexidraw.scene')).toBe('creation');
    expect(getActivityTier('fm.leadsheet.sheet')).toBe('creation');
    expect(getActivityTier('at.brickster.creation')).toBe('creation');
    // 2026-10-06 profile-of-the-day queue onboards.
    expect(getActivityTier('supply.skillz.skill')).toBe('creation');
    expect(getActivityTier('place.birds.sighting')).toBe('creation');
    expect(getActivityTier('blue.skymap.geo.map')).toBe('creation');
    // 2026-10-20 profile-of-the-day queue onboards.
    expect(getActivityTier('space.opendeck.deck')).toBe('creation');
    expect(getActivityTier('com.chive.recipe')).toBe('creation');
    expect(getActivityTier('space.atbb.post')).toBe('creation');
    expect(getActivityTier('org.passingreads.book.note')).toBe('creation');
    expect(getActivityTier('at.isnot.review')).toBe('creation');
    // 2026-12-29 profile-of-the-day queue onboards.
    expect(getActivityTier('at.atmosynth.patch')).toBe('creation');
  });

  it('returns "action" for a known action NSID', () => {
    expect(getActivityTier('app.bsky.feed.like')).toBe('action');
  });

  it('returns "filtered" for a known filtered NSID', () => {
    expect(getActivityTier('app.bsky.graph.block')).toBe('filtered');
  });

  it('returns "filtered" for an unknown NSID (safe default)', () => {
    expect(getActivityTier('com.example.not.real')).toBe('filtered');
  });

  it('returns "filtered" for an empty string without throwing', () => {
    expect(getActivityTier('')).toBe('filtered');
  });

  it('handles malformed input cleanly', () => {
    expect(getActivityTier('not-an-nsid')).toBe('filtered');
    expect(getActivityTier('.....')).toBe('filtered');
  });
});

describe('getLexiconEntry', () => {
  it('returns the full entry for a known NSID', () => {
    const entry = getLexiconEntry('app.bsky.feed.like');
    expect(entry).not.toBeNull();
    expect(entry?.tier).toBe('action');
    expect(entry?.app).toBe('bluesky');
  });

  it('includes notes when present in the taxonomy', () => {
    const entry = getLexiconEntry('app.bsky.graph.block');
    expect(entry?.notes).toBeTypeOf('string');
  });

  it('returns null for unknown NSIDs', () => {
    expect(getLexiconEntry('com.example.not.real')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(getLexiconEntry('')).toBeNull();
  });
});

describe('getTierMeta', () => {
  it('returns metadata for creation tier', () => {
    const meta = getTierMeta('creation');
    expect(meta.label).toBe('Made');
    expect(meta.shownOnPublicProfile).toBe(true);
    expect(meta.description).toBeTypeOf('string');
    expect(meta.description.length).toBeGreaterThan(0);
  });

  it('returns metadata for action tier', () => {
    const meta = getTierMeta('action');
    expect(meta.label).toBe('Did');
    expect(meta.shownOnPublicProfile).toBe(false);
  });

  it('returns metadata for filtered tier with null label', () => {
    const meta = getTierMeta('filtered');
    expect(meta.label).toBeNull();
    expect(meta.shownOnPublicProfile).toBe(false);
  });
});

describe('getActivityTaxonomyVersion', () => {
  it('returns the version and updated date from the taxonomy JSON', () => {
    const version = getActivityTaxonomyVersion();
    expect(version.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(version.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('ACTIVITY_TIERS taxonomy', () => {
  it('loads more than 100 lexicon entries (sanity check)', () => {
    expect(Object.keys(ACTIVITY_TIERS.lexicons).length).toBeGreaterThan(100);
  });

  it('every entry has a valid tier value', () => {
    const validTiers = new Set(['creation', 'action', 'filtered']);
    for (const entry of Object.values(ACTIVITY_TIERS.lexicons)) {
      expect(validTiers.has(entry.tier)).toBe(true);
    }
  });
});

describe('taxonomy completeness', () => {
  // sifa-workspace#345: the taxonomy had drifted to the point where 55 of the
  // 79 collections sifa-api scans were absent. getActivityTier defaults absent
  // NSIDs to 'filtered', so those apps were classified as hidden while
  // rendering fine in production, and the docs table generated from this file
  // was missing most of what Sifa supports.
  //
  // The counterpart test lives in sifa-api, where the registry is, and asserts
  // every scanned collection resolves here. This one guards the shape.
  it('gives every entry a tier and an owning app', () => {
    for (const [nsid, entry] of Object.entries(ACTIVITY_TIERS.lexicons)) {
      expect(entry.tier, `${nsid} has no tier`).toBeTruthy();
      expect(entry.app, `${nsid} has no app`).toBeTruthy();
    }
  });

  it('uses only the three declared tiers', () => {
    const declared = new Set(Object.keys(ACTIVITY_TIERS.tiers));
    for (const [nsid, entry] of Object.entries(ACTIVITY_TIERS.lexicons)) {
      expect(declared, `${nsid} has an undeclared tier: ${entry.tier}`).toContain(entry.tier);
    }
  });

  it('keys every entry by a plausible NSID', () => {
    for (const nsid of Object.keys(ACTIVITY_TIERS.lexicons)) {
      expect(nsid, `${nsid} is not a dotted NSID`).toMatch(
        /^[a-z][a-z0-9-]*(\.[a-zA-Z0-9-]+){2,}$/,
      );
    }
  });
});
