import { z } from 'zod';

/**
 * "Tools & gear" payloads from sifa-api (`/api/tools/*` and the profile view).
 * Sifa's own types: this package never depends on `@singi-labs/using-sdk`.
 */

/** An http(s) URL, so a hostile payload cannot smuggle a `javascript:` href. */
const httpUrl = z.string().refine((s) => /^https?:\/\//i.test(s), {
  message: 'must be an http(s) URL',
});

/** Status values the section shows; planned items never reach a client. */
export const TOOL_STATUSES = ['using', 'trying', 'dropped'] as const;
export type ToolStatus = (typeof TOOL_STATUSES)[number];

/** Sifa records a tool can be linked to, as sifa-api accepts them. */
export const TOOL_LINK_COLLECTIONS = [
  'id.sifa.profile.skill',
  'id.sifa.profile.project',
  'id.sifa.profile.education',
  'id.sifa.profile.involvement',
  'id.sifa.profile.position',
] as const;
export type ToolLinkCollection = (typeof TOOL_LINK_COLLECTIONS)[number];

/** The record a tool is linked to (request body and `links` entries). */
export const ToolLinkTargetSchema = z.object({
  collection: z.enum(TOOL_LINK_COLLECTIONS),
  rkey: z.string().min(1),
});
export type ToolLinkTarget = z.infer<typeof ToolLinkTargetSchema>;

/** A tool as a linked record (skill, project, ...) carries it. */
export const ProfileToolRefSchema = z.object({
  rkey: z.string(),
  name: z.string(),
  /** Same-origin icon path, or null (render a monogram). */
  iconPath: z.string().nullable(),
  /** uses.at thing page; only for listed things. */
  productUrl: httpUrl.nullable(),
  status: z.enum(TOOL_STATUSES),
});
export type ProfileToolRef = z.infer<typeof ProfileToolRefSchema>;

/** Where a tool is linked, with the target's display title. */
export const ToolLinkedToSchema = z.object({
  collection: z.string(),
  rkey: z.string(),
  title: z.string(),
});
export type ToolLinkedTo = z.infer<typeof ToolLinkedToSchema>;

/** A tool in the profile's "Tools & gear" section. */
export const ProfileToolSchema = ProfileToolRefSchema.extend({
  startedAt: z.string().optional(),
  endedAt: z.string().optional(),
  area: z.string().optional(),
  category: z.string().optional(),
  kind: z.string().optional(),
  linkedTo: z.array(ToolLinkedToSchema),
  hidden: z.boolean(),
  /** Owner view only: `https://uses.at/items/<rkey>`. */
  editUrl: httpUrl.optional(),
});
export type ProfileTool = z.infer<typeof ProfileToolSchema>;

/** A catalog thing as the typeahead and URL resolver return it. */
export const ToolSearchResultSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.string(),
  domain: z.string().nullable(),
  description: z.string().nullable(),
});
export type ToolSearchResult = z.infer<typeof ToolSearchResultSchema>;

/** `GET /api/tools/search`. `degraded` means the catalog did not answer. */
export const ToolSearchResponseSchema = z.object({
  results: z.array(ToolSearchResultSchema),
  degraded: z.boolean(),
});
export type ToolSearchResponse = z.infer<typeof ToolSearchResponseSchema>;

/** `GET /api/tools/resolve-url`. */
export const ToolResolveUrlResponseSchema = z.object({
  result: ToolSearchResultSchema.nullable(),
  degraded: z.boolean(),
});
export type ToolResolveUrlResponse = z.infer<typeof ToolResolveUrlResponseSchema>;

/** One of the member's own items from `GET /api/tools/mine`. */
export const MyToolSchema = z.object({
  rkey: z.string(),
  name: z.string(),
  url: z.string().nullable(),
  kind: z.string().nullable(),
  status: z.string().nullable(),
  contexts: z.array(z.string()),
  thingId: z.string().nullable(),
  resolveState: z.string(),
  // Only when the resolution matches the item's current version; null on older API builds.
  iconPath: z.string().nullable().default(null),
  productUrl: z.string().nullable().default(null),
  links: z.array(ToolLinkTargetSchema.extend({ collection: z.string() })),
});
export type MyTool = z.infer<typeof MyToolSchema>;

export const MyToolsResponseSchema = z.object({ items: z.array(MyToolSchema) });
export type MyToolsResponse = z.infer<typeof MyToolsResponseSchema>;

/** A tool offered for a project, education or involvement entry. */
export type ToolSuggestion = ProfileToolRef;

/** `GET /api/tools/suggestions`. */
export const ToolSuggestionsResponseSchema = z.object({
  suggestions: z.array(ProfileToolRefSchema),
});
export type ToolSuggestionsResponse = z.infer<typeof ToolSuggestionsResponseSchema>;

/** `tools` on the session payload. Unknown means `canAdd: false`. */
export const ToolsSessionStateSchema = z.object({
  canAdd: z.boolean(),
  declined: z.boolean(),
});
export type ToolsSessionState = z.infer<typeof ToolsSessionStateSchema>;

/** Collections a suggestion can be asked for (never a position). */
export const TOOL_SUGGESTION_COLLECTIONS = [
  'id.sifa.profile.project',
  'id.sifa.profile.education',
  'id.sifa.profile.involvement',
] as const;
export type ToolSuggestionCollection = (typeof TOOL_SUGGESTION_COLLECTIONS)[number];
