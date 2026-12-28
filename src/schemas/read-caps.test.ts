import { describe, expect, it } from 'vitest';

import { EmploymentVerificationRecordSchema } from './employment-verification.js';
import { OrgProfileRecordSchema } from './org-profile.js';
import { ProfileEducationRecordSchema } from './profile-education.js';
import { ProfileHonorRecordSchema } from './profile-honor.js';
import { ProfileInvestmentRecordSchema } from './profile-investment.js';
import { ProfileInvolvementRecordSchema } from './profile-involvement.js';
import { ProfilePositionRecordSchema } from './profile-position.js';
import { ProfilePresentationRecordSchema } from './profile-presentation.js';
import { ProfilePresentationDeliveryRecordSchema } from './profile-presentation-delivery.js';
import { ProfileProjectRecordSchema } from './profile-project.js';
import { ProfilePublicationRecordSchema } from './profile-publication.js';
import { ProfileSelfRecordSchema } from './profile-self.js';
import { ProfileSkillRecordSchema } from './profile-skill.js';
import { LEXICON_ARRAY_CAPS } from './shared.js';

/**
 * Read schemas accept every record the lexicon accepts. Array caps follow the
 * rule from singi-labs/sifa-workspace#833: a value-set field is capped at the
 * number of known values, every other array at the #833 target cap
 * (`LEXICON_ARRAY_CAPS`; the sifa-lexicons change follows). Sifa's own, lower
 * editor limits live in `write/` and must never leak into these schemas.
 */

const NOW = '2026-12-28T10:00:00.000Z';
const CAP = LEXICON_ARRAY_CAPS.default;
const DID = 'did:plc:abcdefghijklmnopqrstuvwx';
const SKILL_URI = `at://${DID}/id.sifa.profile.skill/3kabcdefghijk`;
const TOOL_URI = `at://${DID}/is.using.item/3kabcdefghijk`;

const many = <T>(n: number, make: (i: number) => T): T[] =>
  Array.from({ length: n }, (_, i) => make(i));
const did = (i: number) => `did:plc:${i.toString(36).padStart(24, 'a')}`;
const skillRef = () => ({ uri: SKILL_URI });
const toolRef = () => ({ uri: TOOL_URI });
const artifactLink = (i: number) => ({ url: `https://example.com/${i}` });
const presentationLink = (i: number) => ({ uri: `https://example.com/${i}` });

type Case = {
  schema: { safeParse: (v: unknown) => { success: boolean } };
  base: Record<string, unknown>;
  field: string;
  cap: number;
  item: (i: number) => unknown;
};

const cases: Record<string, Case> = {
  'self.preferredWorkplace (6 known values)': {
    schema: ProfileSelfRecordSchema,
    base: { createdAt: NOW },
    field: 'preferredWorkplace',
    cap: 6,
    item: (i) => `id.sifa.defs#workplace${i}`,
  },
  'self.openTo (9 known values, lexicon cap 10)': {
    schema: ProfileSelfRecordSchema,
    base: { createdAt: NOW },
    field: 'openTo',
    cap: 10,
    item: (i) => `id.sifa.defs#openTo${i}`,
  },
  'self.industries': {
    schema: ProfileSelfRecordSchema,
    base: { createdAt: NOW },
    field: 'industries',
    cap: CAP,
    item: (i) => ({ industry: `id.sifa.defs#industry${i}` }),
  },
  'self.langs': {
    schema: ProfileSelfRecordSchema,
    base: { createdAt: NOW },
    field: 'langs',
    cap: CAP,
    item: (i) => `x-${i.toString(36)}`,
  },
  'skill.tools': {
    schema: ProfileSkillRecordSchema,
    base: { name: 'Photo editing', createdAt: NOW },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'skill.contexts (2 known values)': {
    schema: ProfileSkillRecordSchema,
    base: { name: 'Photo editing', createdAt: NOW },
    field: 'contexts',
    cap: 2,
    item: (i) => `id.sifa.defs#context${i}`,
  },
  'publication.authors': {
    schema: ProfilePublicationRecordSchema,
    base: { title: 'A Paper', createdAt: NOW },
    field: 'authors',
    cap: LEXICON_ARRAY_CAPS.authors,
    item: (i) => ({ name: `Author ${i}` }),
  },
  'publication.relatedIdentifiers': {
    schema: ProfilePublicationRecordSchema,
    base: { title: 'A Paper', createdAt: NOW },
    field: 'relatedIdentifiers',
    cap: CAP,
    item: (i) => ({ identifier: `10.1000/${i}`, relationType: 'IsVersionOf' }),
  },
  'project.members': {
    schema: ProfileProjectRecordSchema,
    base: { name: 'Portal', createdAt: NOW },
    field: 'members',
    cap: CAP,
    item: (i) => ({ did: did(i) }),
  },
  'project.events': {
    schema: ProfileProjectRecordSchema,
    base: { name: 'Portal', createdAt: NOW },
    field: 'events',
    cap: CAP,
    item: (i) => ({ event: { uri: `at://${DID}/community.lexicon.calendar.event/3k${i}` } }),
  },
  'project.skills': {
    schema: ProfileProjectRecordSchema,
    base: { name: 'Portal', createdAt: NOW },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'project.tools': {
    schema: ProfileProjectRecordSchema,
    base: { name: 'Portal', createdAt: NOW },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'involvement.collaborators': {
    schema: ProfileInvolvementRecordSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource', createdAt: NOW },
    field: 'collaborators',
    cap: CAP,
    item: (i) => ({ did: did(i) }),
  },
  'involvement.links': {
    schema: ProfileInvolvementRecordSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource', createdAt: NOW },
    field: 'links',
    cap: CAP,
    item: artifactLink,
  },
  'involvement.skills': {
    schema: ProfileInvolvementRecordSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource', createdAt: NOW },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'involvement.tools': {
    schema: ProfileInvolvementRecordSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource', createdAt: NOW },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'position.skills': {
    schema: ProfilePositionRecordSchema,
    base: { company: 'Sifa', title: 'Founder', startedAt: '2026-03', createdAt: NOW },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'position.tools': {
    schema: ProfilePositionRecordSchema,
    base: { company: 'Sifa', title: 'Founder', startedAt: '2026-03', createdAt: NOW },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'education.skills': {
    schema: ProfileEducationRecordSchema,
    base: { institution: 'University', createdAt: NOW },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'education.tools': {
    schema: ProfileEducationRecordSchema,
    base: { institution: 'University', createdAt: NOW },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'honor.links': {
    schema: ProfileHonorRecordSchema,
    base: { title: 'Best Community Builder', createdAt: NOW },
    field: 'links',
    cap: CAP,
    item: artifactLink,
  },
  'investment.links': {
    schema: ProfileInvestmentRecordSchema,
    base: { company: 'ShopAgentic', createdAt: NOW },
    field: 'links',
    cap: CAP,
    item: artifactLink,
  },
  'presentation.intendedAudiences': {
    schema: ProfilePresentationRecordSchema,
    base: { title: 'A Talk', createdAt: NOW },
    field: 'intendedAudiences',
    cap: CAP,
    item: (i) => `Audience ${i}`,
  },
  'presentation.links': {
    schema: ProfilePresentationRecordSchema,
    base: { title: 'A Talk', createdAt: NOW },
    field: 'links',
    cap: CAP,
    item: presentationLink,
  },
  'presentationDelivery.links': {
    schema: ProfilePresentationDeliveryRecordSchema,
    base: { createdAt: NOW },
    field: 'links',
    cap: CAP,
    item: presentationLink,
  },
  'presentationDelivery.coSpeakers': {
    schema: ProfilePresentationDeliveryRecordSchema,
    base: { createdAt: NOW },
    field: 'coSpeakers',
    cap: CAP,
    item: did,
  },
  'org.profile.entityRefs': {
    schema: OrgProfileRecordSchema,
    base: { name: 'Acme', createdAt: NOW },
    field: 'entityRefs',
    cap: CAP,
    item: (i) => `https://ror.org/${i}`,
  },
  'org.profile.addresses': {
    schema: OrgProfileRecordSchema,
    base: { name: 'Acme', createdAt: NOW },
    field: 'addresses',
    cap: CAP,
    item: (i) => ({ locality: `City ${i}`, country: 'NL' }),
  },
  'org.profile.links': {
    schema: OrgProfileRecordSchema,
    base: { name: 'Acme', createdAt: NOW },
    field: 'links',
    cap: CAP,
    item: (i) => ({ name: `Link ${i}`, url: `https://acme.example/${i}` }),
  },
  'org.profile.industries': {
    schema: OrgProfileRecordSchema,
    base: { name: 'Acme', createdAt: NOW },
    field: 'industries',
    cap: CAP,
    item: (i) => ({ industry: `Industry ${i}` }),
  },
  'org.profile.aliases': {
    schema: OrgProfileRecordSchema,
    base: { name: 'Acme', createdAt: NOW },
    field: 'aliases',
    cap: CAP,
    item: (i) => `Alias ${i}`,
  },
  'verification.employment.evidence': {
    schema: EmploymentVerificationRecordSchema,
    base: {
      subject: 'did:plc:subject',
      position: { uri: 'at://did:plc:subject/id.sifa.profile.position/3abc' },
      status: 'id.sifa.defs#employmentCurrent',
      methods: ['id.sifa.defs#verifiedByOrg'],
      title: 'Engineer',
      startedAt: '2020-01',
      verifiedAt: NOW,
      createdAt: NOW,
    },
    field: 'evidence',
    cap: CAP,
    item: (i) => ({ uri: `at://did:plc:org/id.sifa.org.employmentAttestation/3${i}` }),
  },
};

describe('read schema array caps follow the lexicon, not Sifa app limits', () => {
  it.each(Object.entries(cases))('%s', (_name, c) => {
    const at = c.schema.safeParse({ ...c.base, [c.field]: many(c.cap, c.item) });
    expect(at.success, `${c.field} with ${c.cap} items must be accepted`).toBe(true);
    const over = c.schema.safeParse({ ...c.base, [c.field]: many(c.cap + 1, c.item) });
    expect(over.success, `${c.field} with ${c.cap + 1} items must be rejected`).toBe(false);
  });
});
