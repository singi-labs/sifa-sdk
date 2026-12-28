import { describe, expect, it } from 'vitest';

import {
  MyToolsResponseSchema,
  ProfileToolRefSchema,
  ProfileToolSchema,
  ToolLinkTargetSchema,
  ToolResolveUrlResponseSchema,
  ToolSearchResponseSchema,
  ToolSuggestionsResponseSchema,
  ToolsSessionStateSchema,
} from './tools.js';

const ref = {
  rkey: '3k1',
  name: 'Figma',
  iconPath: '/api/tools/icon/abc',
  productUrl: 'https://uses.at/things/abc',
  status: 'using',
};

describe('ProfileToolRefSchema', () => {
  it('accepts the compact shape', () => {
    expect(ProfileToolRefSchema.parse(ref)).toEqual(ref);
  });

  it('accepts null icon and product url', () => {
    expect(ProfileToolRefSchema.parse({ ...ref, iconPath: null, productUrl: null })).toBeTruthy();
  });

  it('rejects a status the section never shows', () => {
    expect(ProfileToolRefSchema.safeParse({ ...ref, status: 'planned' }).success).toBe(false);
  });

  it('rejects a script-bearing product url', () => {
    expect(
      ProfileToolRefSchema.safeParse({ ...ref, productUrl: 'javascript:alert(1)' }).success,
    ).toBe(false);
  });
});

describe('ProfileToolSchema', () => {
  const full = {
    ...ref,
    startedAt: '2024-01',
    endedAt: '2025',
    area: 'tech',
    category: 'design',
    kind: 'software',
    linkedTo: [{ collection: 'id.sifa.profile.project', rkey: 'p1', title: 'Sifa' }],
    hidden: false,
    editUrl: 'https://uses.at/items/3k1',
  };

  it('accepts the owner shape', () => {
    expect(ProfileToolSchema.parse(full)).toEqual(full);
  });

  it('accepts the visitor shape without optional fields', () => {
    const visitor = { ...ref, linkedTo: [], hidden: false };
    expect(ProfileToolSchema.parse(visitor)).toEqual(visitor);
  });

  it('requires linkedTo and hidden', () => {
    expect(ProfileToolSchema.safeParse(ref).success).toBe(false);
  });

  it('rejects a non-http editUrl', () => {
    expect(ProfileToolSchema.safeParse({ ...full, editUrl: 'javascript:alert(1)' }).success).toBe(
      false,
    );
  });
});

describe('ToolLinkTargetSchema', () => {
  it('accepts the five link collections', () => {
    for (const collection of [
      'id.sifa.profile.skill',
      'id.sifa.profile.project',
      'id.sifa.profile.education',
      'id.sifa.profile.involvement',
      'id.sifa.profile.position',
    ]) {
      expect(ToolLinkTargetSchema.safeParse({ collection, rkey: 'x' }).success).toBe(true);
    }
  });

  it('rejects other collections', () => {
    expect(
      ToolLinkTargetSchema.safeParse({ collection: 'app.bsky.feed.post', rkey: 'x' }).success,
    ).toBe(false);
  });
});

describe('response schemas', () => {
  const thing = {
    id: 'abc',
    name: 'Figma',
    kind: 'software',
    domain: 'figma.com',
    description: null,
  };

  it('parses search with the degraded flag', () => {
    expect(
      ToolSearchResponseSchema.parse({ results: [thing], degraded: false }).results,
    ).toHaveLength(1);
    expect(ToolSearchResponseSchema.parse({ results: [], degraded: true }).degraded).toBe(true);
  });

  it('parses resolve-url with a null result', () => {
    expect(ToolResolveUrlResponseSchema.parse({ result: null, degraded: true }).result).toBeNull();
    expect(ToolResolveUrlResponseSchema.parse({ result: thing, degraded: false }).result?.id).toBe(
      'abc',
    );
  });

  it('parses my tools', () => {
    const item = {
      rkey: '3k1',
      name: 'Figma',
      url: null,
      kind: 'software',
      status: 'using',
      contexts: ['contextProfessional'],
      thingId: null,
      resolveState: 'pending',
      links: [{ collection: 'id.sifa.profile.skill', rkey: 's1' }],
    };
    expect(MyToolsResponseSchema.parse({ items: [item] }).items[0]?.links).toHaveLength(1);
  });

  it('keeps icon path and product url on my tools, null when absent', () => {
    const base = {
      rkey: '3k1',
      name: 'Figma',
      url: null,
      kind: 'software',
      status: 'using',
      contexts: [],
      thingId: 'abc',
      resolveState: 'resolved',
      links: [],
    };
    const withIcon = MyToolsResponseSchema.parse({
      items: [
        { ...base, iconPath: '/api/tools/icon/abc?v=1', productUrl: 'https://uses.at/t/abc' },
      ],
    }).items[0];
    expect(withIcon?.iconPath).toBe('/api/tools/icon/abc?v=1');
    expect(withIcon?.productUrl).toBe('https://uses.at/t/abc');
    const older = MyToolsResponseSchema.parse({ items: [base] }).items[0];
    expect(older?.iconPath).toBeNull();
    expect(older?.productUrl).toBeNull();
  });

  it('parses suggestions', () => {
    expect(ToolSuggestionsResponseSchema.parse({ suggestions: [ref] }).suggestions).toHaveLength(1);
  });

  it('parses the session state', () => {
    expect(ToolsSessionStateSchema.parse({ canAdd: false, declined: true })).toEqual({
      canAdd: false,
      declined: true,
    });
    expect(ToolsSessionStateSchema.safeParse({ canAdd: 'yes', declined: false }).success).toBe(
      false,
    );
  });
});
