import { describe, it, expect } from 'vitest';
import type { Profile } from '../types/index.js';
import {
  ALL_SECTIONS,
  SECTION_GROUPS,
  SECTION_LABELS,
  filterHidden,
  getVisibleSectionIds,
  isSectionPopulated,
  visibleItems,
} from './section-model.js';

function profile(overrides: Partial<Profile>): Profile {
  return {
    positions: [],
    education: [],
    skills: [],
    ...overrides,
  } as Profile;
}

describe('ALL_SECTIONS order (evidence-first)', () => {
  const ids: string[] = ALL_SECTIONS.map((s) => s.id);

  it('matches the agreed evidence-first order', () => {
    expect(ids).toEqual([
      'about',
      'career',
      'projects',
      'presentations',
      'publications',
      'skills',
      'tools',
      'credentials',
      'education',
      'courses',
      'awards',
      'involvement',
      'investments',
      'languages',
      'other-profiles',
    ]);
  });

  it('places Skills at the end of the Experience block, right after Publications', () => {
    expect(ids.indexOf('skills')).toBe(ids.indexOf('publications') + 1);
  });

  it('places Tools & gear right after Skills', () => {
    expect(ids.indexOf('tools')).toBe(ids.indexOf('skills') + 1);
  });

  it('places the show-your-work block (projects, talks, publications) above the formal block', () => {
    expect(ids.indexOf('projects')).toBeLessThan(ids.indexOf('credentials'));
    expect(ids.indexOf('presentations')).toBeLessThan(ids.indexOf('publications'));
    expect(ids.indexOf('publications')).toBeLessThan(ids.indexOf('credentials'));
  });

  it('demotes Courses below Projects, Talks, and Publications', () => {
    for (const earlier of ['projects', 'presentations', 'publications', 'education']) {
      expect(ids.indexOf('courses')).toBeGreaterThan(ids.indexOf(earlier));
    }
  });
});

describe('section groups', () => {
  it('every section maps to a known group', () => {
    const groupIds = new Set(SECTION_GROUPS.map((g) => g.id));
    for (const sec of ALL_SECTIONS) {
      expect(groupIds.has(sec.group)).toBe(true);
    }
  });

  it('each group occupies a contiguous run in section order', () => {
    const order = ALL_SECTIONS.map((s) => s.group);
    const runs = order.filter((g, i) => i === 0 || g !== order[i - 1]);
    expect(runs.length).toBe(new Set(order).size);
  });
});

describe('SECTION_LABELS', () => {
  it('has an English label for every section id', () => {
    for (const { id } of ALL_SECTIONS) {
      expect(SECTION_LABELS[id]).toBeTruthy();
    }
  });

  it('labels tools as "Tools & gear"', () => {
    expect(SECTION_LABELS.tools).toBe('Tools & gear');
  });

  it('renders other-profiles as "Links"', () => {
    expect(SECTION_LABELS['other-profiles']).toBe('Links');
  });
});

describe('isSectionPopulated: presentations', () => {
  it('is populated when there are presentations', () => {
    expect(
      isSectionPopulated(profile({ presentations: [{ rkey: 'p1' }] as never }), 'presentations'),
    ).toBe(true);
  });

  it('is populated when there are only standalone deliveries', () => {
    expect(
      isSectionPopulated(
        profile({ presentationDeliveries: [{ rkey: 'd1' }] as never }),
        'presentations',
      ),
    ).toBe(true);
  });

  it('is not populated when both are empty', () => {
    expect(
      isSectionPopulated(
        profile({ presentations: [], presentationDeliveries: [] }),
        'presentations',
      ),
    ).toBe(false);
  });

  it('is false for an unknown section id', () => {
    expect(isSectionPopulated(profile({}), 'nope')).toBe(false);
  });
});

describe('isSectionPopulated: hidden items', () => {
  // Every section whose items carry the owner-hide flag.
  const hideable = [
    ['career', 'positions'],
    ['education', 'education'],
    ['courses', 'courses'],
    ['projects', 'projects'],
    ['tools', 'tools'],
    ['credentials', 'certifications'],
    ['publications', 'publications'],
    ['involvement', 'involvement'],
    ['investments', 'investments'],
    ['awards', 'honors'],
    ['languages', 'languages'],
    ['other-profiles', 'externalAccounts'],
  ] as const;

  it.each(hideable)('%s: hidden-only is empty, one visible item is populated', (id, key) => {
    expect(isSectionPopulated(profile({ [key]: [{ rkey: 'a', hidden: true }] }), id)).toBe(false);
    expect(
      isSectionPopulated(
        profile({
          [key]: [{ rkey: 'a', hidden: true }, { rkey: 'b' }],
        }),
        id,
      ),
    ).toBe(true);
  });

  it('is not populated when every item is hidden (visitor view)', () => {
    expect(
      isSectionPopulated(
        profile({ education: [{ rkey: 'e1', hidden: true }] as never }),
        'education',
      ),
    ).toBe(false);
    expect(
      isSectionPopulated(
        profile({ publications: [{ rkey: 'p1', hidden: true }] as never }),
        'publications',
      ),
    ).toBe(false);
  });

  it('is populated when at least one item is visible', () => {
    expect(
      isSectionPopulated(
        profile({
          positions: [
            { rkey: 'a', hidden: true },
            { rkey: 'b', hidden: false },
          ] as never,
        }),
        'career',
      ),
    ).toBe(true);
  });

  it('ignores hidden presentations and deliveries', () => {
    expect(
      isSectionPopulated(
        profile({
          presentations: [{ rkey: 'p1', hidden: true }] as never,
          presentationDeliveries: [{ rkey: 'd1', hidden: true }] as never,
        }),
        'presentations',
      ),
    ).toBe(false);
  });

  it('visitors do not see a section whose only entry is hidden', () => {
    const p = profile({ education: [{ rkey: 'e1', hidden: true }] as never });
    expect(getVisibleSectionIds(p, false)).not.toContain('education');
    expect(getVisibleSectionIds(p, true)).toContain('education');
  });
});

describe('getVisibleSectionIds', () => {
  it('owners see every section regardless of content', () => {
    const ids = getVisibleSectionIds(profile({}), true);
    expect(ids).toEqual(ALL_SECTIONS.map((s) => s.id));
  });

  it('visitors only see populated sections', () => {
    const p = profile({ positions: [{ rkey: 'x' }] as never, about: 'hi', headline: 'eng' });
    const ids = getVisibleSectionIds(p, false);
    expect(ids).toContain('about');
    expect(ids).toContain('career');
    expect(ids).not.toContain('education');
  });
});

describe('filterHidden / visibleItems', () => {
  const items = [{ rkey: 'a' }, { rkey: 'b', hidden: true }, { rkey: 'c' }];

  it('filterHidden drops hidden items', () => {
    expect(filterHidden(items).map((i) => i.rkey)).toEqual(['a', 'c']);
  });

  it('filterHidden tolerates undefined', () => {
    expect(filterHidden(undefined)).toEqual([]);
  });

  it('visibleItems keeps hidden items for the owner', () => {
    expect(visibleItems(items, true).map((i) => i.rkey)).toEqual(['a', 'b', 'c']);
  });

  it('visibleItems drops hidden items for a visitor', () => {
    expect(visibleItems(items, false).map((i) => i.rkey)).toEqual(['a', 'c']);
  });
});

describe('investments placement', () => {
  const ids: string[] = ALL_SECTIONS.map((s) => s.id);

  // Adjacent to involvement but not inside it. The two records are near-neighbours
  // in how people think about them, and completely different in what they hold:
  // one is work contributed, the other capital deployed.
  it('sits directly after involvement, as its own section', () => {
    expect(ids.indexOf('investments')).toBe(ids.indexOf('involvement') + 1);
  });

  // Evidence-first ordering: what someone did comes before what they hold.
  it('sits below the show-your-work and formal blocks', () => {
    expect(ids.indexOf('investments')).toBeGreaterThan(ids.indexOf('projects'));
    expect(ids.indexOf('investments')).toBeGreaterThan(ids.indexOf('credentials'));
  });
});

describe('tools section visibility', () => {
  const tool = { rkey: 't', name: 'Figma', hidden: false };

  it('shows owners the section with no tools', () => {
    expect(getVisibleSectionIds(profile({}), true)).toContain('tools');
  });

  it('hides the section from visitors with no tools or only hidden tools', () => {
    expect(getVisibleSectionIds(profile({}), false)).not.toContain('tools');
    expect(
      getVisibleSectionIds(profile({ tools: [{ ...tool, hidden: true }] as never }), false),
    ).not.toContain('tools');
  });

  it('shows visitors the section with a visible tool', () => {
    expect(getVisibleSectionIds(profile({ tools: [tool] as never }), false)).toContain('tools');
  });
});
