import {
  apiFetch,
  apiWrite,
  ApiError,
  type ApiFetchOptions,
  type SifaApiConfig,
  type WriteFailure,
  type WriteIssue,
  type WriteResult,
} from '../client.js';
import {
  MyToolsResponseSchema,
  ToolResolveUrlResponseSchema,
  ToolSearchResponseSchema,
  ToolSuggestionsResponseSchema,
  type MyToolsResponse,
  type ToolLinkTarget,
  type ToolResolveUrlResponse,
  type ToolSearchResponse,
  type ToolSuggestion,
  type ToolSuggestionCollection,
} from '../../schemas/tools.js';

/** Body of `POST /api/tools`. */
export interface CreateToolInput {
  name: string;
  url?: string;
  kind?: 'software' | 'hardware' | 'service';
  /** uses.at catalog id from the typeahead or URL resolver. */
  thingId?: string;
  /** Add the new item to this Sifa record in the same write. */
  link?: ToolLinkTarget;
}

/** Variables for {@link dismissToolSuggestion}. */
export interface DismissToolSuggestionInput {
  collection: ToolSuggestionCollection;
  rkey: string;
  /** rkey of the suggested tool. */
  itemRkey: string;
}

export type CreateToolFailure = Omit<WriteFailure, 'success'> & { success: false } & (
    | {
        /** The session lacks `repo:is.using.item`: ask for the permission first. */
        reason: 'scope_insufficient';
        requiredScope: string;
      }
    | {
        /** The member is at the item cap; manage tools on uses.at. */
        reason: 'item_limit';
      }
    | { reason: 'failed' }
  );

/** Result of {@link createTool}: never throws; branch on `success`, then `reason`. */
export type CreateToolResult = { success: true; rkey: string; uri: string } | CreateToolFailure;

function toIssues(raw: unknown): WriteIssue[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const issues: WriteIssue[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const { path, message } = entry as { path?: unknown; message?: unknown };
    if (typeof message !== 'string' || !Array.isArray(path)) continue;
    const segments: unknown[] = path;
    if (!segments.every((p) => typeof p === 'string' || typeof p === 'number')) continue;
    issues.push({ path: segments, message });
  }
  return issues;
}

/**
 * Add a tool (an `is.using.item`) and optionally link it to a Sifa record in one
 * write. Needs the `repo:is.using.item` grant: without it sifa-api answers 403
 * `scope_insufficient` (typed here with `requiredScope`) and at the item cap 409
 * `item_limit`. Never throws.
 */
export async function createTool(
  config: SifaApiConfig,
  input: CreateToolInput,
  options: Omit<ApiFetchOptions, 'method' | 'body'> = {},
): Promise<CreateToolResult> {
  try {
    const data = await apiFetch<{ rkey: string; uri: string }>(config, '/api/tools', {
      method: 'POST',
      credentials: 'include',
      ...options,
      body: input,
    });
    return { success: true, rkey: data.rkey, uri: data.uri };
  } catch (e) {
    if (!(e instanceof ApiError))
      return { success: false, reason: 'failed', error: 'Network error' };
    const body = (e.body && typeof e.body === 'object' ? e.body : {}) as {
      error?: unknown;
      message?: unknown;
      requiredScope?: unknown;
      issues?: unknown;
    };
    const error =
      typeof body.message === 'string'
        ? body.message
        : typeof body.error === 'string'
          ? body.error
          : `Request failed (${e.status})`;
    const common = {
      success: false as const,
      error,
      status: e.status,
      ...(e.retryAfterSeconds !== undefined ? { retryAfterSeconds: e.retryAfterSeconds } : {}),
    };
    if (e.status === 403 && body.error === 'scope_insufficient') {
      return {
        ...common,
        reason: 'scope_insufficient',
        requiredScope:
          typeof body.requiredScope === 'string' ? body.requiredScope : 'repo:is.using.item',
      };
    }
    if (e.status === 409 && body.error === 'item_limit') return { ...common, reason: 'item_limit' };
    const issues = toIssues(body.issues);
    return { ...common, reason: 'failed', ...(issues ? { issues } : {}) };
  }
}

/** Link an existing tool to a Sifa record. Needs no `is.using` grant. */
export function linkTool(
  config: SifaApiConfig,
  itemRkey: string,
  target: ToolLinkTarget,
  options: ApiFetchOptions = {},
): Promise<WriteResult> {
  return apiWrite(config, `/api/tools/${encodeURIComponent(itemRkey)}/links`, 'POST', {
    body: target,
    ...options,
  });
}

/** Remove one link; the tool itself stays. */
export function unlinkTool(
  config: SifaApiConfig,
  itemRkey: string,
  target: ToolLinkTarget,
  options: ApiFetchOptions = {},
): Promise<WriteResult> {
  const path = [itemRkey, 'links', target.collection, target.rkey]
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return apiWrite(config, `/api/tools/${path}`, 'DELETE', options);
}

/** The signed-in member's own tools with their link targets (for pickers). */
export async function fetchMyTools(
  config: SifaApiConfig,
  options: ApiFetchOptions = {},
): Promise<MyToolsResponse> {
  const data = await apiFetch<unknown>(config, '/api/tools/mine', {
    credentials: 'include',
    cache: 'no-store',
    ...options,
  });
  return MyToolsResponseSchema.parse(data);
}

/**
 * Catalog typeahead. `degraded: true` means the catalog did not answer: offer
 * "add by name and URL" only. A blank query returns an empty result without a
 * network call.
 */
export async function searchTools(
  config: SifaApiConfig,
  query: string,
  options: ApiFetchOptions = {},
): Promise<ToolSearchResponse> {
  const q = query.trim();
  if (!q) return { results: [], degraded: false };
  const data = await apiFetch<unknown>(
    config,
    `/api/tools/search?${new URLSearchParams({ q }).toString()}`,
    { credentials: 'include', cache: 'no-store', ...options },
  );
  return ToolSearchResponseSchema.parse(data);
}

/** Prefill from a pasted product URL. `result` is null when the catalog has no match. */
export async function resolveToolUrl(
  config: SifaApiConfig,
  url: string,
  options: ApiFetchOptions = {},
): Promise<ToolResolveUrlResponse> {
  const data = await apiFetch<unknown>(
    config,
    `/api/tools/resolve-url?${new URLSearchParams({ url }).toString()}`,
    { credentials: 'include', cache: 'no-store', ...options },
  );
  return ToolResolveUrlResponseSchema.parse(data);
}

/**
 * Tools suggested for a project, education or involvement entry (owner only;
 * never for a position).
 */
export async function fetchToolSuggestions(
  config: SifaApiConfig,
  input: { collection: ToolSuggestionCollection; rkey: string },
  options: ApiFetchOptions = {},
): Promise<ToolSuggestion[]> {
  const params = new URLSearchParams({ collection: input.collection, rkey: input.rkey });
  const data = await apiFetch<unknown>(config, `/api/tools/suggestions?${params.toString()}`, {
    credentials: 'include',
    cache: 'no-store',
    ...options,
  });
  return ToolSuggestionsResponseSchema.parse(data).suggestions;
}

/** Stop suggesting this tool for this entry. */
export function dismissToolSuggestion(
  config: SifaApiConfig,
  input: DismissToolSuggestionInput,
  options: ApiFetchOptions = {},
): Promise<WriteResult> {
  return apiWrite(config, '/api/tools/suggestions/dismiss', 'POST', { body: input, ...options });
}

/** Record "not now" on the optional tools permission: nothing prompts by itself afterwards. */
export function declineTools(
  config: SifaApiConfig,
  options: ApiFetchOptions = {},
): Promise<WriteResult> {
  return apiWrite(config, '/api/tools/consent', 'POST', {
    body: { decision: 'declined' },
    ...options,
  });
}
