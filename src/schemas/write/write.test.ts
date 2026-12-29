import { describe, expect, it } from 'vitest';

import { LEXICON_ARRAY_CAPS } from '../shared.js';

import {
  CertificationWriteSchema,
  CourseWriteSchema,
  EducationWriteSchema,
  ExternalAccountWriteSchema,
  HonorWriteSchema,
  InvestmentWriteSchema,
  InvolvementWriteSchema,
  LanguageWriteSchema,
  OrgEmploymentAttestationWriteSchema,
  OrgProfileWriteSchema,
  PositionWriteSchema,
  PresentationDeliveryWriteSchema,
  PresentationWriteSchema,
  ProfileLocationWriteSchema,
  ProfileSelfWriteSchema,
  ProjectWriteSchema,
  PublicationWriteSchema,
  SkillWriteSchema,
  VALID_PLATFORMS,
  VolunteeringWriteSchema,
  httpUrlOrNull,
  isValidDateOnly,
  isValidPartialDate,
  normalizeUrl,
  optionalUrl,
  toolRefSchema,
} from './index.js';

describe('PositionWriteSchema', () => {
  it('accepts a minimal position with only a title', () => {
    // company is optional to support freelancer / independent employment.
    // If sifa-api's current behavior differs, that's the bug this schema fixes.
    expect(PositionWriteSchema.safeParse({ title: 'Freelance developer' }).success).toBe(true);
  });

  it('accepts a full position with company', () => {
    const parsed = PositionWriteSchema.safeParse({
      company: 'Acme Corp',
      title: 'Staff engineer',
      description: 'Building distributed systems',
      employmentType: 'full-time',
      startedAt: '2020-01',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects an empty title', () => {
    expect(PositionWriteSchema.safeParse({ title: '' }).success).toBe(false);
  });

  it('rejects a title over 256 chars', () => {
    expect(PositionWriteSchema.safeParse({ title: 'x'.repeat(257) }).success).toBe(false);
  });

  it('accepts explicit null on optional fields (API echo shape)', () => {
    const parsed = PositionWriteSchema.safeParse({
      title: 'Engineer',
      company: null,
      description: null,
      startedAt: null,
      endedAt: null,
    });
    expect(parsed.success).toBe(true);
  });
});

describe('EducationWriteSchema', () => {
  it('requires institution', () => {
    expect(EducationWriteSchema.safeParse({ institution: '' }).success).toBe(false);
    expect(EducationWriteSchema.safeParse({ institution: 'MIT' }).success).toBe(true);
  });

  it('accepts an EQF level 1 to 8 or null to clear it (#594)', () => {
    expect(EducationWriteSchema.safeParse({ institution: 'MIT', eqfLevel: 8 }).success).toBe(true);
    expect(EducationWriteSchema.safeParse({ institution: 'MIT', eqfLevel: null }).success).toBe(
      true,
    );
    for (const bad of [0, 9, 6.5, '7']) {
      expect(EducationWriteSchema.safeParse({ institution: 'MIT', eqfLevel: bad }).success).toBe(
        false,
      );
    }
  });
});

describe('SkillWriteSchema', () => {
  it('requires name and caps at 100 chars', () => {
    expect(SkillWriteSchema.safeParse({ name: '' }).success).toBe(false);
    expect(SkillWriteSchema.safeParse({ name: 'x'.repeat(101) }).success).toBe(false);
    expect(SkillWriteSchema.safeParse({ name: 'TypeScript', category: 'technical' }).success).toBe(
      true,
    );
  });

  it('accepts an optional subCategory grouping label', () => {
    expect(SkillWriteSchema.safeParse({ name: 'React', subCategory: 'Frontend' }).success).toBe(
      true,
    );
  });

  it('treats an empty or whitespace-only subCategory as absent (never persisted)', () => {
    const parsed = SkillWriteSchema.safeParse({ name: 'React', subCategory: '   ' });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.subCategory).toBeUndefined();
  });
});

describe('CertificationWriteSchema', () => {
  it('accepts a bare name; drops invalid URLs via optionalUrl transform', () => {
    const parsed = CertificationWriteSchema.safeParse({
      name: 'CKA',
      credentialUrl: 'not-a-url',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.credentialUrl).toBeUndefined();
  });
});

describe('HonorWriteSchema', () => {
  it('no company field; title required, issuer optional (per product intent)', () => {
    expect(HonorWriteSchema.safeParse({ title: 'Award' }).success).toBe(true);
    expect(HonorWriteSchema.safeParse({ title: 'Award', issuer: null }).success).toBe(true);
  });
});

describe('PublicationWriteSchema relatedIdentifiers (#590)', () => {
  it('accepts a preprint link and stores a DOI identifier bare', () => {
    const parsed = PublicationWriteSchema.parse({
      title: 'Preprint',
      relatedIdentifiers: [
        { identifier: 'https://doi.org/10.1234/Published', relationType: 'IsPreprintOf' },
      ],
    });
    expect(parsed.relatedIdentifiers).toEqual([
      { identifier: '10.1234/Published', relationType: 'IsPreprintOf' },
    ]);
  });
  it('keeps an AT-URI identifier as written and rejects an unknown identifier type', () => {
    const uri = 'at://did:plc:me/id.sifa.profile.publication/3abc';
    expect(
      PublicationWriteSchema.parse({
        title: 'X',
        relatedIdentifiers: [
          { identifier: uri, identifierType: 'AT-URI', relationType: 'IsVersionOf' },
        ],
      }).relatedIdentifiers?.[0]?.identifier,
    ).toBe(uri);
    expect(
      PublicationWriteSchema.safeParse({
        title: 'X',
        relatedIdentifiers: [
          { identifier: 'x', identifierType: 'ISBN', relationType: 'IsVersionOf' },
        ],
      }).success,
    ).toBe(false);
  });
});

describe('ProjectWriteSchema role (#596)', () => {
  it("accepts the user's own role, and null to clear it", () => {
    expect(ProjectWriteSchema.safeParse({ name: 'MNE-BIDS', role: 'Maintainer' }).success).toBe(
      true,
    );
    expect(ProjectWriteSchema.safeParse({ name: 'MNE-BIDS', role: null }).success).toBe(true);
    expect(ProjectWriteSchema.safeParse({ name: 'X', role: 'x'.repeat(257) }).success).toBe(false);
  });
});

describe('ProjectWriteSchema events (sifa-workspace#667)', () => {
  const EVENT =
    'at://did:plc:lehcqqkwzcwvjvw66uthu5oq/community.lexicon.calendar.event/3lte3c7x43l2e';

  it('keeps linked events, with an optional per-occurrence role', () => {
    const parsed = ProjectWriteSchema.safeParse({
      name: 'ATmosphereConf',
      events: [{ event: { uri: EVENT }, role: 'Organizer' }],
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.events).toEqual([{ event: { uri: EVENT }, role: 'Organizer' }]);
  });

  it('accepts an empty list, which clears the links', () => {
    const parsed = ProjectWriteSchema.safeParse({ name: 'X', events: [] });
    expect(parsed.data?.events).toEqual([]);
  });

  it('rejects a malformed event ref and more than 500 event links', () => {
    expect(
      ProjectWriteSchema.safeParse({ name: 'X', events: [{ event: { uri: 'nope' } }] }).success,
    ).toBe(false);
    const many = Array.from({ length: 501 }, () => ({ event: { uri: EVENT } }));
    expect(ProjectWriteSchema.safeParse({ name: 'X', events: many }).success).toBe(false);
  });
});

describe('CourseWriteSchema teaching fields (#592)', () => {
  it('accepts a taught course with a role, a partial-date period and a position at-uri', () => {
    expect(
      CourseWriteSchema.safeParse({
        name: 'Intro to Neuroscience',
        role: 'id.sifa.defs#courseTaught',
        startedAt: '2015-09',
        endedAt: '2017',
        position: 'at://did:plc:abc/id.sifa.profile.position/3k2',
      }).success,
    ).toBe(true);
  });
  it('rejects a malformed period date or position', () => {
    expect(CourseWriteSchema.safeParse({ name: 'X', startedAt: 'fall 2015' }).success).toBe(false);
    expect(CourseWriteSchema.safeParse({ name: 'X', position: 'not-a-uri' }).success).toBe(false);
  });
  it('accepts an education at-uri on any course (#595)', () => {
    expect(
      CourseWriteSchema.safeParse({
        name: 'Statistics 101',
        education: 'at://did:plc:abc/id.sifa.profile.education/3edu',
      }).success,
    ).toBe(true);
    expect(CourseWriteSchema.safeParse({ name: 'X', education: 'not-a-uri' }).success).toBe(false);
  });
  it('accepts explicit nulls to clear the teaching fields', () => {
    expect(
      CourseWriteSchema.safeParse({
        name: 'X',
        role: null,
        startedAt: null,
        endedAt: null,
        position: null,
      }).success,
    ).toBe(true);
  });
});

describe('CourseWriteSchema', () => {
  it('no company field; name required, institution optional (per product intent)', () => {
    expect(CourseWriteSchema.safeParse({ name: 'Distributed Systems' }).success).toBe(true);
    expect(CourseWriteSchema.safeParse({ name: 'Algorithms', institution: null }).success).toBe(
      true,
    );
  });
});

describe('ProjectWriteSchema, PublicationWriteSchema, VolunteeringWriteSchema, LanguageWriteSchema', () => {
  it('all accept their minimal required inputs', () => {
    expect(ProjectWriteSchema.safeParse({ name: 'Sifa' }).success).toBe(true);
    expect(PublicationWriteSchema.safeParse({ title: 'A paper' }).success).toBe(true);
    expect(VolunteeringWriteSchema.safeParse({ organization: 'Red Cross' }).success).toBe(true);
    expect(LanguageWriteSchema.safeParse({ name: 'Dutch' }).success).toBe(true);
  });
});

describe('PublicationWriteSchema authors', () => {
  // The regression this schema fixes: `authors` was absent, so an object
  // schema stripped every co-author and the write endpoint persisted a
  // publication with none. Assert survival, not just acceptance -- parsing
  // succeeded before too, silently and with the field gone.
  it('accepts 6,000 co-authors and rejects 6,001 (LEXICON_ARRAY_CAPS.authors)', () => {
    const authors = (n: number) => Array.from({ length: n }, (_, i) => ({ name: `Author ${i}` }));
    expect(
      PublicationWriteSchema.safeParse({
        title: 'A paper',
        authors: authors(LEXICON_ARRAY_CAPS.authors),
      }).success,
    ).toBe(true);
    expect(
      PublicationWriteSchema.safeParse({
        title: 'A paper',
        authors: authors(LEXICON_ARRAY_CAPS.authors + 1),
      }).success,
    ).toBe(false);
  });

  it('keeps a name-only co-author', () => {
    const parsed = PublicationWriteSchema.safeParse({
      title: 'A paper',
      authors: [{ name: 'A. Example' }],
    });
    expect(parsed.success).toBe(true);
    expect(parsed.success && parsed.data.authors).toEqual([{ name: 'A. Example' }]);
  });

  it('keeps the DID on a co-author linked to an account', () => {
    const parsed = PublicationWriteSchema.safeParse({
      title: 'A paper',
      authors: [{ name: 'A. Example', did: 'did:plc:alice' }],
    });
    expect(parsed.success && parsed.data.authors?.[0]?.did).toBe('did:plc:alice');
  });

  it('rejects a co-author with no name', () => {
    // The lexicon requires it: an entry with no name is an empty line in
    // someone's author list, and nothing renders it.
    expect(PublicationWriteSchema.safeParse({ title: 'A paper', authors: [{}] }).success).toBe(
      false,
    );
    expect(
      PublicationWriteSchema.safeParse({ title: 'A paper', authors: [{ name: '' }] }).success,
    ).toBe(false);
  });

  it('rejects a malformed DID rather than storing it', () => {
    expect(
      PublicationWriteSchema.safeParse({
        title: 'A paper',
        authors: [{ name: 'A. Example', did: 'alice.example.com' }],
      }).success,
    ).toBe(false);
  });
});

describe('PublicationWriteSchema doi and type (singi-labs/sifa-workspace#386)', () => {
  it('keeps a bare DOI', () => {
    const parsed = PublicationWriteSchema.safeParse({ title: 'A Paper', doi: '10.1234/example' });
    expect(parsed.success && parsed.data.doi).toBe('10.1234/example');
  });

  it('normalizes a pasted resolver URL to the bare DOI', () => {
    // Publisher pages and citation managers hand you the URL. Storing it as
    // written would leave three spellings of one identifier and nothing to
    // dedupe on.
    const parsed = PublicationWriteSchema.safeParse({
      title: 'A Paper',
      doi: 'https://doi.org/10.1234/example',
    });
    expect(parsed.success && parsed.data.doi).toBe('10.1234/example');
  });

  it('accepts a null doi (cleared on the form)', () => {
    const parsed = PublicationWriteSchema.safeParse({ title: 'A Paper', doi: null });
    expect(parsed.success && parsed.data.doi).toBe(null);
  });

  it('keeps a known ORCID work type', () => {
    const parsed = PublicationWriteSchema.safeParse({ title: 'A Paper', type: 'journal-article' });
    expect(parsed.success && parsed.data.type).toBe('journal-article');
  });

  it('keeps a type outside the known set', () => {
    // Open on purpose: a publication from Standard.site, RSS, or typed by hand
    // need not fit ORCID's list.
    const parsed = PublicationWriteSchema.safeParse({ title: 'A Paper', type: 'zine' });
    expect(parsed.success && parsed.data.type).toBe('zine');
  });

  it('is valid with neither', () => {
    expect(PublicationWriteSchema.safeParse({ title: 'A Paper' }).success).toBe(true);
  });
});

describe('ProjectWriteSchema members', () => {
  it('accepts a member with only a did', () => {
    const parsed = ProjectWriteSchema.safeParse({
      name: 'Sifa',
      members: [{ did: 'did:plc:abc123' }],
    });
    expect(parsed.success).toBe(true);
  });

  it('accepts a role and title alongside the did', () => {
    const parsed = ProjectWriteSchema.safeParse({
      name: 'Sifa',
      members: [
        { did: 'did:plc:abc123', role: 'id.sifa.defs#projectCore', title: 'Backend Engineer' },
      ],
    });
    expect(parsed.success).toBe(true);
  });

  // A handle is not an identity: it can be reassigned to someone else. The
  // picker resolves to a DID before writing, and this is the backstop.
  it('rejects a handle in place of a did', () => {
    const parsed = ProjectWriteSchema.safeParse({
      name: 'Sifa',
      members: [{ did: 'alice.bsky.social' }],
    });
    expect(parsed.success).toBe(false);
  });

  it('rejects a 501st member', () => {
    const parsed = ProjectWriteSchema.safeParse({
      name: 'Sifa',
      members: Array.from({ length: 501 }, (_, i) => ({ did: `did:plc:abc${i}` })),
    });
    expect(parsed.success).toBe(false);
  });

  it('accepts a projectRef linking this entry to someone elses record', () => {
    const parsed = ProjectWriteSchema.safeParse({
      name: 'Sifa',
      projectRef: { uri: 'at://did:plc:other/id.sifa.profile.project/3kxyz' },
    });
    expect(parsed.success).toBe(true);
  });
});

describe('ProfileSelfWriteSchema', () => {
  it('.passthrough() means unknown fields are preserved (intentional)', () => {
    const parsed = ProfileSelfWriteSchema.safeParse({
      headline: 'Engineer',
      // Simulates a new field the API accepts before the client SDK knows about it.
      unknownFutureField: 'some value',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect((parsed.data as Record<string, unknown>).unknownFutureField).toBe('some value');
    }
  });

  it('caps headline at 220 graphemes', () => {
    expect(ProfileSelfWriteSchema.safeParse({ headline: 'x'.repeat(220) }).success).toBe(true);
    expect(ProfileSelfWriteSchema.safeParse({ headline: 'x'.repeat(221) }).success).toBe(false);
  });

  it('accepts avatarSource actor.rpg.sprite, and null to clear it', () => {
    expect(ProfileSelfWriteSchema.safeParse({ avatarSource: 'actor.rpg.sprite' }).success).toBe(
      true,
    );
    expect(ProfileSelfWriteSchema.safeParse({ avatarSource: null }).success).toBe(true);
  });

  it('rejects an avatarSource Sifa cannot render', () => {
    expect(ProfileSelfWriteSchema.safeParse({ avatarSource: 'com.example.avatar' }).success).toBe(
      false,
    );
  });

  it('accepts namePronunciation and caps it at 640 bytes', () => {
    expect(ProfileSelfWriteSchema.safeParse({ namePronunciation: 'Foo-kuh' }).success).toBe(true);
    expect(ProfileSelfWriteSchema.safeParse({ namePronunciation: 'x'.repeat(641) }).success).toBe(
      false,
    );
  });
});

describe('ProfileLocationWriteSchema', () => {
  it('requires address and type', () => {
    expect(
      ProfileLocationWriteSchema.safeParse({
        address: { country: 'NL' },
        type: 'primary',
      }).success,
    ).toBe(true);

    expect(
      ProfileLocationWriteSchema.safeParse({
        address: { country: 'NL' },
        // missing type
      }).success,
    ).toBe(false);
  });
});

describe('ExternalAccountWriteSchema', () => {
  it('rejects platforms outside VALID_PLATFORMS', () => {
    expect(
      ExternalAccountWriteSchema.safeParse({
        platform: 'bluesky', // Deliberately NOT in VALID_PLATFORMS today.
        url: 'https://bsky.app/profile/x',
      }).success,
    ).toBe(false);
  });

  it('accepts known platforms and normalizes bare hostnames', () => {
    const parsed = ExternalAccountWriteSchema.safeParse({
      platform: 'github',
      url: 'github.com/gxjansen',
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.url).toBe('https://github.com/gxjansen');
  });

  it('trims the label', () => {
    const parsed = ExternalAccountWriteSchema.parse({
      platform: 'github',
      url: 'https://github.com/gxjansen',
      label: '  My code  ',
    });
    expect(parsed.label).toBe('My code');
  });

  it('drops a whitespace-only label so it is never stored blank', () => {
    for (const label of ['', '   ', '\t\n']) {
      const parsed = ExternalAccountWriteSchema.parse({
        platform: 'github',
        url: 'https://github.com/gxjansen',
        label,
      });
      expect(parsed.label).toBeUndefined();
      // What actually travels to the API and on to the PDS carries no label key.
      expect(JSON.parse(JSON.stringify(parsed))).not.toHaveProperty('label');
    }
  });
});

describe('VALID_PLATFORMS', () => {
  it('is a stable readonly tuple with `other` present', () => {
    expect(VALID_PLATFORMS).toContain('other');
    expect(VALID_PLATFORMS).toContain('github');
    // Reference stability
    const a = VALID_PLATFORMS;
    const b = VALID_PLATFORMS;
    expect(a).toBe(b);
  });
});

describe('normalizeUrl + optionalUrl', () => {
  it('normalizeUrl prepends https:// when scheme absent', () => {
    expect(normalizeUrl('example.com')).toBe('https://example.com');
    expect(normalizeUrl('http://x.com')).toBe('http://x.com');
    expect(normalizeUrl('https://x.com')).toBe('https://x.com');
  });

  it('optionalUrl drops invalid values to undefined without raising', () => {
    const schema = optionalUrl();
    expect(schema.parse('https://x.com')).toBe('https://x.com');
    expect(schema.parse('not a url')).toBeUndefined();
    expect(schema.parse(undefined)).toBeUndefined();
  });

  // A dangerous scheme parses as a URL (`new URL('javascript:x')` does not throw),
  // so the old parse-only check stored it. optionalUrl must drop anything that is
  // not http(s) so a script-bearing scheme is never written to the PDS.
  it('optionalUrl drops dangerous non-http(s) schemes', () => {
    const schema = optionalUrl();
    expect(schema.parse('javascript:alert(1)')).toBeUndefined();
    expect(schema.parse('data:text/html,x')).toBeUndefined();
    expect(schema.parse('http://x.com')).toBe('http://x.com');
    expect(schema.parse('https://x.com')).toBe('https://x.com');
  });
});

describe('httpUrlOrNull', () => {
  it('returns the string for http(s)', () => {
    expect(httpUrlOrNull('https://x.com')).toBe('https://x.com');
    expect(httpUrlOrNull('http://x.com')).toBe('http://x.com');
  });
  it('blocks dangerous schemes and garbage', () => {
    expect(httpUrlOrNull('javascript:alert(1)')).toBeNull();
    expect(httpUrlOrNull('data:text/html,x')).toBeNull();
    expect(httpUrlOrNull('not a url')).toBeNull();
    expect(httpUrlOrNull(42)).toBeNull();
  });
});

describe('isValidDateOnly', () => {
  it('accepts real dates in YYYY-MM-DD form', () => {
    expect(isValidDateOnly('2024-01-15')).toBe(true);
    expect(isValidDateOnly('2000-02-29')).toBe(true); // leap year
  });
  it('rejects impossible dates and wrong shapes', () => {
    expect(isValidDateOnly('2024-02-30')).toBe(false);
    expect(isValidDateOnly('2024-13-01')).toBe(false);
    expect(isValidDateOnly('2024-1-1')).toBe(false);
    expect(isValidDateOnly('not a date')).toBe(false);
    expect(isValidDateOnly(1234)).toBe(false);
  });
});

describe('isValidPartialDate', () => {
  it('accepts a year, a month, or a real day', () => {
    expect(isValidPartialDate('2024')).toBe(true);
    expect(isValidPartialDate('2024-01')).toBe(true);
    expect(isValidPartialDate('2024-12')).toBe(true);
    expect(isValidPartialDate('2024-01-15')).toBe(true);
  });
  it('rejects impossible months and days and wrong shapes', () => {
    expect(isValidPartialDate('2024-00')).toBe(false);
    expect(isValidPartialDate('2024-13')).toBe(false);
    expect(isValidPartialDate('2024-02-30')).toBe(false);
    expect(isValidPartialDate('24')).toBe(false);
    expect(isValidPartialDate('2024-1')).toBe(false);
    expect(isValidPartialDate(2024)).toBe(false);
  });
});

describe('PositionWriteSchema (entityRef added in this PR)', () => {
  it('accepts a valid https entityRef', () => {
    expect(
      PositionWriteSchema.safeParse({
        title: 'Engineer',
        entityRef: 'https://www.wikidata.org/wiki/Q123',
      }).success,
    ).toBe(true);
  });
  it('rejects an ftp:// entityRef', () => {
    expect(
      PositionWriteSchema.safeParse({
        title: 'Engineer',
        entityRef: 'ftp://example.com/x',
      }).success,
    ).toBe(false);
  });
});

describe('PositionWriteSchema tools', () => {
  const uri = 'at://did:plc:abc123/com.example.tool/3kabctool01';
  const refs = (n: number) => Array.from({ length: n }, () => ({ uri }));
  it('accepts up to 50 tool refs, an empty list and null', () => {
    for (const tools of [refs(1), refs(50), [], null]) {
      expect(PositionWriteSchema.safeParse({ title: 'Engineer', tools }).success).toBe(true);
    }
  });
  it('rejects 501 tool refs and a non-at-uri', () => {
    expect(PositionWriteSchema.safeParse({ title: 'Engineer', tools: refs(501) }).success).toBe(
      false,
    );
    expect(
      PositionWriteSchema.safeParse({ title: 'Engineer', tools: [{ uri: 'https://x.test/t' }] })
        .success,
    ).toBe(false);
  });
});

describe('CourseWriteSchema (credential + completedAt added in this PR)', () => {
  it('accepts a course with an at-uri credential reference', () => {
    expect(
      CourseWriteSchema.safeParse({
        name: 'Algorithms',
        credential: 'at://did:plc:x/id.sifa.profile.certification/y',
        completedAt: '2024-01-15',
      }).success,
    ).toBe(true);
  });
  it('rejects a non-at-uri credential', () => {
    expect(
      CourseWriteSchema.safeParse({
        name: 'Algorithms',
        credential: 'https://example.com/cert',
      }).success,
    ).toBe(false);
  });
});

describe('PublicationWriteSchema (subtitle added in this PR)', () => {
  it('accepts subtitle up to 2000 chars', () => {
    expect(
      PublicationWriteSchema.safeParse({
        title: 'Paper',
        subtitle: 'A subtitle',
      }).success,
    ).toBe(true);
    expect(
      PublicationWriteSchema.safeParse({
        title: 'Paper',
        subtitle: 'x'.repeat(2001),
      }).success,
    ).toBe(false);
  });
});

describe('InvolvementWriteSchema', () => {
  it('accepts minimum kind + rejects non-DID upstreamDid', () => {
    expect(InvolvementWriteSchema.safeParse({ kind: 'maintainer' }).success).toBe(true);
    expect(
      InvolvementWriteSchema.safeParse({
        kind: 'maintainer',
        upstreamDid: 'not-a-did',
      }).success,
    ).toBe(false);
  });
  it('accepts artifact links with http(s) URLs; rejects javascript:', () => {
    expect(
      InvolvementWriteSchema.safeParse({
        kind: 'contributor',
        links: [{ url: 'https://github.com/x/y/pull/1' }],
      }).success,
    ).toBe(true);
    expect(
      InvolvementWriteSchema.safeParse({
        kind: 'contributor',
        links: [{ url: 'javascript:alert(1)' }],
      }).success,
    ).toBe(false);
  });
});

describe('PresentationWriteSchema', () => {
  it('accepts a minimum presentation', () => {
    expect(PresentationWriteSchema.safeParse({ title: 'On distributed systems' }).success).toBe(
      true,
    );
  });
  it('rejects maxMinutes < minMinutes', () => {
    expect(
      PresentationWriteSchema.safeParse({
        title: 'Talk',
        duration: { minMinutes: 30, maxMinutes: 20 },
      }).success,
    ).toBe(false);
  });
  it('accepts maxMinutes >= minMinutes', () => {
    expect(
      PresentationWriteSchema.safeParse({
        title: 'Talk',
        duration: { minMinutes: 30, maxMinutes: 45 },
      }).success,
    ).toBe(true);
  });
  it('accepts a coverImage blob, an explicit null, and omission', () => {
    expect(
      PresentationWriteSchema.safeParse({
        title: 'Talk',
        coverImage: { $type: 'blob', ref: { $link: 'bafyx' }, mimeType: 'image/png', size: 10 },
      }).success,
    ).toBe(true);
    expect(PresentationWriteSchema.safeParse({ title: 'Talk', coverImage: null }).success).toBe(
      true,
    );
    expect(PresentationWriteSchema.safeParse({ title: 'Talk' }).success).toBe(true);
  });
});

describe('PresentationDeliveryWriteSchema', () => {
  it('accepts a date in YYYY-MM-DD; rejects an impossible date', () => {
    expect(PresentationDeliveryWriteSchema.safeParse({ date: '2024-06-15' }).success).toBe(true);
    expect(PresentationDeliveryWriteSchema.safeParse({ date: '2024-02-30' }).success).toBe(false);
  });
  it('accepts a month or a year when the exact day is unknown (#591)', () => {
    expect(PresentationDeliveryWriteSchema.safeParse({ date: '2024-06' }).success).toBe(true);
    expect(PresentationDeliveryWriteSchema.safeParse({ date: '2024' }).success).toBe(true);
    expect(PresentationDeliveryWriteSchema.safeParse({ date: '2024-13' }).success).toBe(false);
    expect(PresentationDeliveryWriteSchema.safeParse({ date: '2024-6' }).success).toBe(false);
  });
  it('accepts a structured address, an explicit null, and omission', () => {
    expect(
      PresentationDeliveryWriteSchema.safeParse({
        location: 'Berlin',
        address: { country: 'Germany', region: 'Berlin', locality: 'Berlin' },
      }).success,
    ).toBe(true);
    expect(PresentationDeliveryWriteSchema.safeParse({ address: null }).success).toBe(true);
    expect(PresentationDeliveryWriteSchema.safeParse({}).success).toBe(true);
  });
  it('rejects coSpeakers that are not DIDs', () => {
    expect(
      PresentationDeliveryWriteSchema.safeParse({
        coSpeakers: ['did:plc:x', 'not-a-did'],
      }).success,
    ).toBe(false);
  });
});

describe('OrgProfileWriteSchema', () => {
  it('requires name and createdAt', () => {
    expect(OrgProfileWriteSchema.safeParse({ name: 'Acme', createdAt: '2024-01-01' }).success).toBe(
      true,
    );
    expect(OrgProfileWriteSchema.safeParse({ name: '', createdAt: '2024-01-01' }).success).toBe(
      false,
    );
    expect(OrgProfileWriteSchema.safeParse({ name: 'Acme' }).success).toBe(false);
  });

  it('accepts optional addresses, companySize, and links', () => {
    expect(
      OrgProfileWriteSchema.safeParse({
        name: 'Acme',
        addresses: [{ street: '1 Main St', locality: 'Springfield', country: 'US' }],
        companySize: '51-200',
        links: [{ name: 'Careers', url: 'https://acme.com/jobs' }],
        createdAt: '2024-01-01',
      }).success,
    ).toBe(true);
  });

  it('accepts null for the three new nullable fields', () => {
    expect(
      OrgProfileWriteSchema.safeParse({
        name: 'Acme',
        addresses: null,
        companySize: null,
        links: null,
        createdAt: '2024-01-01',
      }).success,
    ).toBe(true);
  });

  it('caps addresses and links at the lexicon cap, not the editor limit (#833)', () => {
    const links = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ name: `L${i}`, url: `https://acme.com/${i}` }));
    expect(
      OrgProfileWriteSchema.safeParse({
        name: 'Acme',
        addresses: Array.from({ length: 500 }, () => ({ country: 'US' })),
        links: links(500),
        createdAt: '2024-01-01',
      }).success,
    ).toBe(true);
    expect(
      OrgProfileWriteSchema.safeParse({
        name: 'Acme',
        addresses: Array.from({ length: 501 }, () => ({ country: 'US' })),
        createdAt: '2024-01-01',
      }).success,
    ).toBe(false);
    expect(
      OrgProfileWriteSchema.safeParse({ name: 'Acme', links: links(501), createdAt: '2024-01-01' })
        .success,
    ).toBe(false);
  });

  it('requires both name and url on a link', () => {
    expect(
      OrgProfileWriteSchema.safeParse({
        name: 'Acme',
        links: [{ name: 'Careers' }],
        createdAt: '2024-01-01',
      }).success,
    ).toBe(false);
  });

  // Field caps mirror sifa-api's orgAddressSchema / orgLinkSchema exactly (the
  // array caps stay at 10 by design -- the UI limit -- while the API tolerates
  // 20). Before this the SDK caps diverged and rejected values the endpoint
  // accepts (e.g. a free-text country over 10 chars).
  describe('field caps mirror the sifa-api endpoint', () => {
    const base = { name: 'Acme', createdAt: '2024-01-01' };

    it('accepts a free-text country up to 255 and rejects over 255', () => {
      expect(
        OrgProfileWriteSchema.safeParse({ ...base, addresses: [{ country: 'x'.repeat(255) }] })
          .success,
      ).toBe(true);
      expect(
        OrgProfileWriteSchema.safeParse({ ...base, addresses: [{ country: 'x'.repeat(256) }] })
          .success,
      ).toBe(false);
    });

    it('caps companySize at 64', () => {
      expect(
        OrgProfileWriteSchema.safeParse({ ...base, companySize: 'x'.repeat(64) }).success,
      ).toBe(true);
      expect(
        OrgProfileWriteSchema.safeParse({ ...base, companySize: 'x'.repeat(65) }).success,
      ).toBe(false);
    });

    it('accepts a companyType token and caps it at 64', () => {
      expect(OrgProfileWriteSchema.safeParse({ ...base, companyType: 'cooperative' }).success).toBe(
        true,
      );
      expect(OrgProfileWriteSchema.safeParse({ ...base, companyType: null }).success).toBe(true);
      expect(
        OrgProfileWriteSchema.safeParse({ ...base, companyType: 'x'.repeat(65) }).success,
      ).toBe(false);
    });

    it('caps a link name at 255', () => {
      expect(
        OrgProfileWriteSchema.safeParse({
          ...base,
          links: [{ name: 'x'.repeat(255), url: 'https://acme.com' }],
        }).success,
      ).toBe(true);
      expect(
        OrgProfileWriteSchema.safeParse({
          ...base,
          links: [{ name: 'x'.repeat(256), url: 'https://acme.com' }],
        }).success,
      ).toBe(false);
    });

    it('rejects a link url that is not http(s)', () => {
      expect(
        OrgProfileWriteSchema.safeParse({
          ...base,
          links: [{ name: 'x', url: 'javascript:alert(1)' }],
        }).success,
      ).toBe(false);
    });
  });

  describe('self-declared industries / founded / aliases', () => {
    const base = { name: 'Acme', createdAt: '2024-01-01' };

    it('accepts industries, founded, and aliases', () => {
      expect(
        OrgProfileWriteSchema.safeParse({
          ...base,
          industries: [{ industry: 'id.sifa.defs#industryTechnology' }],
          founded: '1998',
          aliases: ['ACME'],
        }).success,
      ).toBe(true);
    });

    it('requires the industry token and caps the arrays at the lexicon cap', () => {
      expect(OrgProfileWriteSchema.safeParse({ ...base, industries: [{}] }).success).toBe(false);
      expect(
        OrgProfileWriteSchema.safeParse({
          ...base,
          industries: Array.from({ length: 500 }, () => ({ industry: 'x' })),
          aliases: Array.from({ length: 500 }, (_, i) => `A${i}`),
        }).success,
      ).toBe(true);
      expect(
        OrgProfileWriteSchema.safeParse({
          ...base,
          industries: Array.from({ length: 501 }, () => ({ industry: 'x' })),
        }).success,
      ).toBe(false);
      expect(
        OrgProfileWriteSchema.safeParse({
          ...base,
          aliases: Array.from({ length: 501 }, (_, i) => `A${i}`),
        }).success,
      ).toBe(false);
    });
  });
});

describe('OrgEmploymentAttestationWriteSchema', () => {
  it('accepts a minimal attestation', () => {
    expect(
      OrgEmploymentAttestationWriteSchema.safeParse({
        subject: 'did:plc:sub',
        position: { uri: 'at://did:plc:x/id.sifa.profile.position/y' },
        status: 'current',
        title: 'Engineer',
        startedAt: '2024-01',
        createdAt: '2024-01-01T00:00:00Z',
      }).success,
    ).toBe(true);
  });
  it('rejects status outside enum', () => {
    expect(
      OrgEmploymentAttestationWriteSchema.safeParse({
        subject: 'did:plc:sub',
        position: { uri: 'at://did:plc:x/id.sifa.profile.position/y' },
        status: 'lapsed',
        title: 'Engineer',
        startedAt: '2024-01',
        createdAt: '2024-01-01T00:00:00Z',
      }).success,
    ).toBe(false);
  });
});

describe('partial-date fields on profile write schemas (sifa-workspace#745)', () => {
  const cases = [
    ['PositionWriteSchema', PositionWriteSchema, { title: 'Engineer' }, ['startedAt', 'endedAt']],
    [
      'EducationWriteSchema',
      EducationWriteSchema,
      { institution: 'Uni' },
      ['startedAt', 'endedAt'],
    ],
    ['ProjectWriteSchema', ProjectWriteSchema, { name: 'Sifa' }, ['startedAt', 'endedAt']],
    ['HonorWriteSchema', HonorWriteSchema, { title: 'Award' }, ['awardedAt']],
    ['PublicationWriteSchema', PublicationWriteSchema, { title: 'Paper' }, ['publishedAt']],
    [
      'CertificationWriteSchema',
      CertificationWriteSchema,
      { name: 'Cert' },
      ['issuedAt', 'expiresAt'],
    ],
    [
      'VolunteeringWriteSchema',
      VolunteeringWriteSchema,
      { organization: 'Org' },
      ['startedAt', 'endedAt'],
    ],
    [
      'InvolvementWriteSchema',
      InvolvementWriteSchema,
      { kind: 'id.sifa.defs#maintainer' },
      ['startedAt', 'endedAt'],
    ],
    [
      'InvestmentWriteSchema',
      InvestmentWriteSchema,
      { company: 'Acme', entityRef: null, viaEntityRef: null },
      ['startedAt', 'endedAt'],
    ],
    [
      'CourseWriteSchema',
      CourseWriteSchema,
      { name: 'Algorithms' },
      ['completedAt', 'startedAt', 'endedAt'],
    ],
  ] as const;

  describe.each(cases)('%s', (_name, schema, base, fields) => {
    // `parsed.data` is the schema's concrete object type; the field name is dynamic here.
    const fieldOf = (data: unknown, field: string) => (data as Record<string, unknown>)[field];

    it.each(fields)('%s accepts year, month and day precision, null and absent', (field) => {
      for (const value of ['2019', '2019-09', '2019-09-12', null, undefined]) {
        expect(schema.safeParse({ ...base, [field]: value }).success).toBe(true);
      }
    });

    it.each(fields)(
      '%s keeps an empty string, which earlier clients send for a cleared date',
      (field) => {
        const parsed = schema.safeParse({ ...base, [field]: '' });
        expect(parsed.success && fieldOf(parsed.data, field)).toBe('');
      },
    );

    it.each(fields)('%s shortens a stored datetime to its calendar day', (field) => {
      const parsed = schema.safeParse({ ...base, [field]: '2024-01-15T00:00:00.000Z' });
      expect(parsed.success && fieldOf(parsed.data, field)).toBe('2024-01-15');
    });

    it.each(fields)('%s rejects malformed values', (field) => {
      for (const value of [
        '19',
        '2019-9',
        '2019-13',
        '2019-02-30',
        '2019-02-30T00:00:00Z',
        '2019-09-01T',
        '2019-09-01Tnonsense',
        'last year',
      ]) {
        expect(schema.safeParse({ ...base, [field]: value }).success).toBe(false);
      }
    });
  });
});

describe('tool and skill link fields', () => {
  const toolUri = 'at://did:plc:abc123/com.example.tool/3kabctool01';
  const skillUri = 'at://did:plc:abc123/id.sifa.profile.skill/3kabcskill1';
  const refs = (n: number, uri: string) => Array.from({ length: n }, () => ({ uri }));

  it('toolRefSchema requires an at-uri and carries no cid', () => {
    expect(toolRefSchema.safeParse({ uri: toolUri }).success).toBe(true);
    expect(toolRefSchema.safeParse({}).success).toBe(false);
    expect(toolRefSchema.safeParse({ uri: 'https://example.com/tool' }).success).toBe(false);
    expect(toolRefSchema.parse({ uri: toolUri, cid: 'bafy' })).toEqual({ uri: toolUri });
  });

  const withTools: Array<
    [
      string,
      (
        | typeof ProjectWriteSchema
        | typeof EducationWriteSchema
        | typeof InvolvementWriteSchema
        | typeof SkillWriteSchema
      ),
      Record<string, unknown>,
    ]
  > = [
    ['ProjectWriteSchema', ProjectWriteSchema, { name: 'Portal' }],
    ['EducationWriteSchema', EducationWriteSchema, { institution: 'Utrecht University' }],
    [
      'InvolvementWriteSchema',
      InvolvementWriteSchema,
      { kind: 'id.sifa.defs#involvementOpenSource' },
    ],
    ['SkillWriteSchema', SkillWriteSchema, { name: 'Photo editing' }],
  ];

  describe.each(withTools)('%s tools', (_name, schema, base) => {
    it('keeps up to 500 tool refs and rejects 501', () => {
      const parsed = schema.safeParse({ ...base, tools: refs(500, toolUri) });
      expect(parsed.success).toBe(true);
      expect((parsed.data as { tools?: unknown[] } | undefined)?.tools).toHaveLength(500);
      expect(schema.safeParse({ ...base, tools: refs(501, toolUri) }).success).toBe(false);
    });

    it('rejects a tool ref without an at-uri', () => {
      expect(schema.safeParse({ ...base, tools: [{}] }).success).toBe(false);
      expect(schema.safeParse({ ...base, tools: [{ uri: 'not a uri' }] }).success).toBe(false);
    });

    it('stays optional', () => {
      expect(schema.safeParse(base).success).toBe(true);
    });
  });

  describe.each([
    ['ProjectWriteSchema', ProjectWriteSchema, { name: 'Portal' }],
    ['EducationWriteSchema', EducationWriteSchema, { institution: 'Utrecht University' }],
  ] as const)('%s skills', (_name, schema, base) => {
    it('keeps up to 500 skill refs and rejects 501', () => {
      const parsed = schema.safeParse({ ...base, skills: refs(500, skillUri) });
      expect(parsed.success).toBe(true);
      expect(parsed.data?.skills).toHaveLength(500);
      expect(schema.safeParse({ ...base, skills: refs(501, skillUri) }).success).toBe(false);
    });

    it('rejects a skill ref without an at-uri', () => {
      expect(schema.safeParse({ ...base, skills: [{ uri: 'not a uri' }] }).success).toBe(false);
    });
  });

  describe('SkillWriteSchema contexts', () => {
    const base = { name: 'Photo editing' };
    const professional = 'id.sifa.defs#contextProfessional';
    const personal = 'id.sifa.defs#contextPersonal';

    it('keeps one or two contexts', () => {
      expect(SkillWriteSchema.parse({ ...base, contexts: [personal] }).contexts).toEqual([
        personal,
      ]);
      expect(
        SkillWriteSchema.parse({ ...base, contexts: [professional, personal] }).contexts,
      ).toEqual([professional, personal]);
    });

    it('accepts an unknown context token (open set)', () => {
      const other = 'com.example.defs#contextOther';
      expect(SkillWriteSchema.parse({ ...base, contexts: [other] }).contexts).toEqual([other]);
    });

    it('rejects three contexts and non-string values', () => {
      expect(
        SkillWriteSchema.safeParse({ ...base, contexts: [professional, personal, 'x#y'] }).success,
      ).toBe(false);
      expect(SkillWriteSchema.safeParse({ ...base, contexts: [1] }).success).toBe(false);
    });
  });
});
