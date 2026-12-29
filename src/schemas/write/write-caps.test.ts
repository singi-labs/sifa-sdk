import { describe, expect, it } from 'vitest';

import { LEXICON_ARRAY_CAPS } from '../shared.js';
import {
  EducationWriteSchema,
  HonorWriteSchema,
  InvestmentWriteSchema,
  InvolvementWriteSchema,
  PositionWriteSchema,
  PresentationDeliveryWriteSchema,
  PresentationWriteSchema,
  ProfileSelfWriteSchema,
  ProjectWriteSchema,
  PublicationWriteSchema,
  SkillWriteSchema,
} from './index.js';

/**
 * Write schemas accept arrays up to the lexicon cap (sifa-workspace#833 step
 * 3). Sifa's editors limit adding items; that limit never applies to what a
 * record another app wrote already holds, so a save never fails on count.
 */

const DID = 'did:plc:abcdefghijklmnopqrstuvwx';
const SKILL_URI = `at://${DID}/id.sifa.profile.skill/3kabcdefghijk`;
const TOOL_URI = `at://${DID}/is.using.item/3kabcdefghijk`;
const EVENT_URI = `at://${DID}/community.lexicon.calendar.event/3kabcdefghijk`;
const CAP = LEXICON_ARRAY_CAPS.default;

const many = <T>(n: number, make: (i: number) => T): T[] =>
  Array.from({ length: n }, (_, i) => make(i));
const did = (i: number) => `did:plc:${i.toString(36).padStart(24, 'a')}`;
const skillRef = () => ({ uri: SKILL_URI });
const toolRef = () => ({ uri: TOOL_URI });
const artifactLink = (i: number) => ({ url: `https://example.com/${i}` });
const presentationLink = (i: number) => ({ uri: `https://example.com/${i}` });
const mediaImage = (i: number) => ({
  $type: 'id.sifa.defs#mediaImage',
  image: { $type: 'blob', ref: { $link: `bafkrei${i}` }, mimeType: 'image/jpeg', size: 1000 },
  alt: `Image ${i}`,
});

type Case = {
  schema: { safeParse: (v: unknown) => { success: boolean; error?: { issues: unknown[] } } };
  base: Record<string, unknown>;
  field: string;
  cap: number;
  item: (i: number) => unknown;
};

const cases: Record<string, Case> = {
  'skill.tools': {
    schema: SkillWriteSchema,
    base: { name: 'Photo editing' },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'education.skills': {
    schema: EducationWriteSchema,
    base: { institution: 'University' },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'education.tools': {
    schema: EducationWriteSchema,
    base: { institution: 'University' },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'position.skills': {
    schema: PositionWriteSchema,
    base: { company: 'Sifa', title: 'Founder', startedAt: '2026-03' },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'position.tools': {
    schema: PositionWriteSchema,
    base: { company: 'Sifa', title: 'Founder', startedAt: '2026-03' },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'investment.links': {
    schema: InvestmentWriteSchema,
    base: { company: 'ShopAgentic' },
    field: 'links',
    cap: CAP,
    item: artifactLink,
  },
  'honor.links': {
    schema: HonorWriteSchema,
    base: { title: 'Best Community Builder' },
    field: 'links',
    cap: CAP,
    item: artifactLink,
  },
  'involvement.links': {
    schema: InvolvementWriteSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource' },
    field: 'links',
    cap: CAP,
    item: artifactLink,
  },
  'involvement.collaborators': {
    schema: InvolvementWriteSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource' },
    field: 'collaborators',
    cap: CAP,
    item: (i) => ({ did: did(i) }),
  },
  'involvement.skills': {
    schema: InvolvementWriteSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource' },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'involvement.tools': {
    schema: InvolvementWriteSchema,
    base: { kind: 'id.sifa.defs#involvementOpenSource' },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
  'publication.authors': {
    schema: PublicationWriteSchema,
    base: { title: 'A Paper' },
    field: 'authors',
    cap: LEXICON_ARRAY_CAPS.authors,
    item: (i) => ({ name: `Author ${i}` }),
  },
  'publication.relatedIdentifiers': {
    schema: PublicationWriteSchema,
    base: { title: 'A Paper' },
    field: 'relatedIdentifiers',
    cap: CAP,
    item: (i) => ({ identifier: `10.1000/${i}`, relationType: 'IsVersionOf' }),
  },
  'presentationDelivery.links': {
    schema: PresentationDeliveryWriteSchema,
    base: {},
    field: 'links',
    cap: CAP,
    item: presentationLink,
  },
  'presentationDelivery.coSpeakers': {
    schema: PresentationDeliveryWriteSchema,
    base: {},
    field: 'coSpeakers',
    cap: CAP,
    item: did,
  },
  'presentation.intendedAudiences': {
    schema: PresentationWriteSchema,
    base: { title: 'A Talk' },
    field: 'intendedAudiences',
    cap: CAP,
    item: (i) => `Audience ${i}`,
  },
  'presentation.links': {
    schema: PresentationWriteSchema,
    base: { title: 'A Talk' },
    field: 'links',
    cap: CAP,
    item: presentationLink,
  },
  'presentation.media': {
    schema: PresentationWriteSchema,
    base: { title: 'A Talk' },
    field: 'media',
    cap: CAP,
    item: mediaImage,
  },
  'project.media': {
    schema: ProjectWriteSchema,
    base: { name: 'Project' },
    field: 'media',
    cap: CAP,
    item: mediaImage,
  },
  'project.links': {
    schema: ProjectWriteSchema,
    base: { name: 'Project' },
    field: 'links',
    cap: CAP,
    item: artifactLink,
  },
  'self.industries': {
    schema: ProfileSelfWriteSchema,
    base: {},
    field: 'industries',
    cap: CAP,
    item: (i) => ({ industry: `id.sifa.defs#industry${i}` }),
  },
  'self.preferredWorkplace (6 known values)': {
    schema: ProfileSelfWriteSchema,
    base: {},
    field: 'preferredWorkplace',
    cap: 6,
    item: (i) => `id.sifa.defs#workplace${i}`,
  },
  'self.langs': {
    schema: ProfileSelfWriteSchema,
    base: {},
    field: 'langs',
    cap: CAP,
    item: (i) => `x-${i.toString(36)}`,
  },
  'project.members': {
    schema: ProjectWriteSchema,
    base: { name: 'Portal' },
    field: 'members',
    cap: CAP,
    item: (i) => ({ did: did(i) }),
  },
  'project.events': {
    schema: ProjectWriteSchema,
    base: { name: 'Portal' },
    field: 'events',
    cap: CAP,
    item: () => ({ event: { uri: EVENT_URI } }),
  },
  'project.skills': {
    schema: ProjectWriteSchema,
    base: { name: 'Portal' },
    field: 'skills',
    cap: CAP,
    item: skillRef,
  },
  'project.tools': {
    schema: ProjectWriteSchema,
    base: { name: 'Portal' },
    field: 'tools',
    cap: CAP,
    item: toolRef,
  },
};

describe('write schema array caps follow the lexicon, not the editor', () => {
  it.each(Object.entries(cases))('%s', (_name, c) => {
    const at = c.schema.safeParse({ ...c.base, [c.field]: many(c.cap, c.item) });
    expect(
      at.success,
      `${c.field} with ${c.cap} items must be accepted: ${JSON.stringify(at.error?.issues.slice(0, 2))}`,
    ).toBe(true);
    const over = c.schema.safeParse({ ...c.base, [c.field]: many(c.cap + 1, c.item) });
    expect(over.success, `${c.field} with ${c.cap + 1} items must be rejected`).toBe(false);
  });
});
