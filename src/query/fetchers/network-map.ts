import {
  apiFetch,
  apiFetchOrNull,
  apiWrite,
  encodeIdentifier,
  type ApiFetchOptions,
  type SifaApiConfig,
  type WriteResult,
} from '../client.js';
import type { NetworkMapGraph } from '../../taxonomy/follow-sources.js';

// Derived from the follow sources registry; re-exported where they always lived.
export { NETWORK_MAP_GRAPHS, type NetworkMapGraph } from '../../taxonomy/follow-sources.js';

/**
 * A person in the viewer's network map. Positions and groups are computed
 * on the server when the map is generated, so every visit shows the same
 * picture.
 */
export interface NetworkMapNode {
  did: string;
  handle: string;
  displayName: string;
  /** Layout position, normalised to about -1000..1000. */
  x: number;
  y: number;
  /** Broad group id. Loosely connected people are not in the map (see `stats.loose`). */
  group: number;
  /** Fine group id inside the broad group; -1 when none. */
  subgroup: number;
  /** Whether this person follows the viewer back. */
  followsYou: boolean;
  /** Links to other contacts in the full graph (not only the backbone). */
  links: number;
  /**
   * Blob CID of the person's avatar, for the image proxy
   * (`/api/blob/{did}/{cid}?v=avatar`). Absent when there is no avatar.
   */
  avatar?: string;
}

/**
 * A backbone link between two people: indices into `NetworkMapResponse.nodes`
 * and a mutual flag (1 = they follow each other).
 */
export type NetworkMapEdge = [source: number, target: number, mutual: 0 | 1];

/** A broad group (`parent: null`) or a subgroup inside one. */
export interface NetworkMapGroup {
  id: number;
  /** Broad group id for subgroups, `null` for broad groups. */
  parent: number | null;
  size: number;
  /** Centroid of the group's members. */
  x: number;
  y: number;
  /** Up to three node indices with the most links inside the group. */
  members: number[];
  /**
   * Words typical of this group compared with the viewer's other groups
   * (subgroups: compared with the rest of their broad group), from public bios
   * and Sifa profile data. Up to 5 for broad groups, 3 for subgroups. Absent on
   * maps generated before keywords existed.
   */
  keywords?: string[];
}

/** Cached network map, format version 2. */
export interface NetworkMapResponse {
  version: 2;
  generatedAt: string;
  expiresAt: string;
  /** The follow graph this map was built from. Absent on older maps (`sifa`). */
  graph?: NetworkMapGraph;
  viewer: { did: string; handle: string; displayName: string; avatar?: string };
  /**
   * Radius around (0, 0), in layout units, that the server keeps free of people
   * so a marker for the viewer can sit there. Absent on older maps.
   */
  centreRadius?: number;
  nodes: NetworkMapNode[];
  edges: NetworkMapEdge[];
  groups: NetworkMapGroup[];
  stats: {
    /** People on the map, excluding the viewer. */
    people: number;
    /** Links between contacts in the full graph. */
    links: number;
    /** Links kept in the backbone that is drawn and laid out. */
    backboneLinks: number;
    mutualLinks: number;
    /** People you follow with no links to other contacts; left out of `nodes`. */
    loose: number;
  };
}

/** Async job tracking generation progress. */
export interface NetworkMapGenerationJob {
  jobId: string;
  did: string;
  /** The follow graph this job builds. Absent on older jobs (`sifa`). */
  graph?: NetworkMapGraph;
  status: 'pending' | 'complete' | 'failed';
  /** 0..100 */
  progress: number;
  createdAt: string;
  completedAt?: string;
  error?: string;
  /**
   * Queue position when the job is still pending and not yet picked up
   * by the worker. 0 = next to run. Absent for in-flight or terminal
   * jobs (and for any backend that doesn't yet report position).
   */
  position?: number;
  /**
   * Estimated remaining seconds, derived server-side from the median
   * historical duration for the user's follow-count bucket multiplied
   * by `position + 1`. Absent when no historical data exists yet.
   */
  etaSeconds?: number;
}

/** Returned by `initiateNetworkMapGeneration` when a new job was started or one was already running. */
export interface NetworkMapPendingJob {
  jobId: string;
  status: 'pending' | 'cached';
}

/** Discriminate the union returned by `initiateNetworkMapGeneration`. */
export function isNetworkMapResponse(
  value: NetworkMapPendingJob | NetworkMapResponse,
): value is NetworkMapResponse {
  return 'version' in value && value.version === 2;
}

/** Options for {@link initiateNetworkMapGeneration}. */
export interface InitiateNetworkMapOptions extends ApiFetchOptions {
  /** Regenerate even when a fresh cached map exists. */
  force?: boolean;
  /** Follow graph to build the map from. The API default is `sifa`. */
  graph?: NetworkMapGraph;
}

/**
 * Kick off a personal network-map computation. The backend returns the
 * cached map immediately when fresh, otherwise it returns a job id that
 * the caller polls via `checkNetworkMapJobStatus`.
 */
export async function initiateNetworkMapGeneration(
  config: SifaApiConfig,
  options: InitiateNetworkMapOptions = {},
): Promise<NetworkMapPendingJob | NetworkMapResponse> {
  const { force, graph, body, ...fetchOptions } = options;
  // Older callers pass `{ body: { force } }`; merge it so `graph` is never dropped.
  const callerBody = typeof body === 'object' && body !== null ? body : {};
  const payload = {
    ...callerBody,
    ...(force !== undefined ? { force } : {}),
    ...(graph !== undefined ? { graph } : {}),
  };
  return apiFetch<NetworkMapPendingJob | NetworkMapResponse>(config, '/api/network-map/generate', {
    method: 'POST',
    credentials: 'include',
    ...fetchOptions,
    ...(Object.keys(payload).length > 0 ? { body: payload } : {}),
  });
}

/**
 * Poll the status of an in-flight generation job. Throws on 404 (unknown
 * or expired job) — callers may want to treat that as terminal failure.
 */
export async function checkNetworkMapJobStatus(
  config: SifaApiConfig,
  jobId: string,
  options: ApiFetchOptions = {},
): Promise<NetworkMapGenerationJob> {
  return apiFetch<NetworkMapGenerationJob>(
    config,
    `/api/network-map/status/${encodeURIComponent(jobId)}`,
    {
      credentials: 'include',
      ...options,
    },
  );
}

function graphQuery(graph: NetworkMapGraph | undefined): string {
  return graph === undefined ? '' : `?${new URLSearchParams({ graph }).toString()}`;
}

/** Options for the network map and group-name fetchers. */
export interface NetworkMapGraphOptions extends ApiFetchOptions {
  /** Follow graph the map belongs to. The API default is `sifa`. */
  graph?: NetworkMapGraph;
}

/**
 * Fetch the most recent cached network map for the authenticated user.
 * Returns `null` when no map has ever been generated (404).
 */
export async function fetchNetworkMap(
  config: SifaApiConfig,
  options: NetworkMapGraphOptions = {},
): Promise<NetworkMapResponse | null> {
  const { graph, ...fetchOptions } = options;
  return apiFetchOrNull<NetworkMapResponse>(config, `/api/network-map${graphQuery(graph)}`, {
    credentials: 'include',
    cache: 'no-store',
    ...fetchOptions,
  });
}

/** Custom group names for the viewer's current map, keyed by group id. */
export type NetworkMapGroupNames = Record<string, string>;

/**
 * Fetch the custom names the viewer gave groups on their current map. The
 * server re-matches saved names to the current groups by member overlap, so
 * names survive a regenerate while the group stays recognisable.
 */
export async function fetchNetworkMapGroupNames(
  config: SifaApiConfig,
  options: NetworkMapGraphOptions = {},
): Promise<NetworkMapGroupNames> {
  const { graph, ...fetchOptions } = options;
  const data = await apiFetch<{ names: NetworkMapGroupNames }>(
    config,
    `/api/network-map/group-names${graphQuery(graph)}`,
    { credentials: 'include', cache: 'no-store', ...fetchOptions },
  );
  return data.names;
}

/**
 * Save (or replace) the custom name of a group on the viewer's current map.
 * `generatedAt` is the map the user is looking at; the server refuses the
 * change (`map_changed`) if a newer map replaced it, because group ids differ.
 */
export async function saveNetworkMapGroupName(
  config: SifaApiConfig,
  groupId: number,
  name: string,
  generatedAt: string,
  options: Omit<NetworkMapGraphOptions, 'method'> = {},
): Promise<WriteResult<{ names?: NetworkMapGroupNames }>> {
  const { graph, ...writeOptions } = options;
  return apiWrite<{ names?: NetworkMapGroupNames }>(
    config,
    `/api/network-map/group-names/${groupId}${graphQuery(graph)}`,
    'PUT',
    { ...writeOptions, body: { name, generatedAt } },
  );
}

/** Remove the custom name of a group on the viewer's current map (see `saveNetworkMapGroupName`). */
export async function deleteNetworkMapGroupName(
  config: SifaApiConfig,
  groupId: number,
  generatedAt: string,
  options: Omit<NetworkMapGraphOptions, 'method'> = {},
): Promise<WriteResult<{ names?: NetworkMapGroupNames }>> {
  const { graph, ...writeOptions } = options;
  const query = new URLSearchParams({ generatedAt, ...(graph !== undefined ? { graph } : {}) });
  return apiWrite<{ names?: NetworkMapGroupNames }>(
    config,
    `/api/network-map/group-names/${groupId}?${query.toString()}`,
    'DELETE',
    writeOptions,
  );
}

/** Response of `GET /api/network-map/graphs`. */
export interface NetworkMapGraphsResponse {
  graphs: Array<{
    graph: NetworkMapGraph;
    /** Accounts the viewer follows in this graph. */
    follows: number;
    /** Whether a cached map exists for this graph. */
    cached: boolean;
  }>;
}

/** List the follow graphs available to the viewer, with follow counts and cache state. */
export async function fetchNetworkMapGraphs(
  config: SifaApiConfig,
  options: ApiFetchOptions = {},
): Promise<NetworkMapGraphsResponse> {
  return apiFetch<NetworkMapGraphsResponse>(config, '/api/network-map/graphs', {
    credentials: 'include',
    cache: 'no-store',
    ...options,
  });
}

/** A published share of the viewer's map for one graph. */
export interface NetworkMapShare {
  graph: NetworkMapGraph;
  /** Public page path on the web origin, e.g. `/p/<handle>/map/<graph>`. */
  url: string;
  /**
   * Root-relative path of the shared PNG on the API origin, with a `?v=<epoch ms>`
   * version query, e.g. `/api/network-map/share/by-handle/<handle>/<graph>/image.png?v=1`.
   */
  imageUrl: string;
  updatedAt: string;
  /** `false` when the public page would 404 for this account. */
  visible?: boolean;
}

/** Whether the viewer currently shares the map of a graph. */
export interface NetworkMapShareStatus {
  shared: boolean;
  updatedAt?: string;
  /** `false` when the public page would 404 for this account. */
  visible?: boolean;
}

/** A shared map as seen by anyone, looked up by the sharer's handle. */
export interface PublicNetworkMapShare {
  handle: string;
  displayName: string | null;
  avatar?: string;
  graph: NetworkMapGraph;
  updatedAt: string;
  imageUrl: string;
}

/** Options for the share fetchers. `graph` is a path segment there, not a query parameter. */
export type NetworkMapShareOptions = Omit<ApiFetchOptions, 'method' | 'body' | 'rawBody'>;

/**
 * Publish (or replace) the shared PNG of the viewer's map for a graph. Never
 * throws: returns a {@link WriteResult} carrying the {@link NetworkMapShare}.
 */
export async function shareNetworkMap(
  config: SifaApiConfig,
  graph: NetworkMapGraph,
  png: Blob | ArrayBuffer | Uint8Array,
  options: NetworkMapShareOptions = {},
): Promise<WriteResult<NetworkMapShare>> {
  const headers = Object.fromEntries(
    Object.entries(options.headers ?? {}).filter(([name]) => name.toLowerCase() !== 'content-type'),
  );
  return apiWrite<NetworkMapShare>(
    config,
    `/api/network-map/share/${encodeURIComponent(graph)}`,
    'PUT',
    { ...options, headers: { ...headers, 'Content-Type': 'image/png' }, rawBody: png },
  );
}

/** Stop sharing the map of a graph. Never throws. */
export async function unshareNetworkMap(
  config: SifaApiConfig,
  graph: NetworkMapGraph,
  options: NetworkMapShareOptions = {},
): Promise<WriteResult> {
  return apiWrite(config, `/api/network-map/share/${encodeURIComponent(graph)}`, 'DELETE', options);
}

/** Whether the viewer shares the map of a graph. */
export async function fetchNetworkMapShareStatus(
  config: SifaApiConfig,
  graph: NetworkMapGraph,
  options: NetworkMapShareOptions = {},
): Promise<NetworkMapShareStatus> {
  return apiFetch<NetworkMapShareStatus>(
    config,
    `/api/network-map/share/${encodeURIComponent(graph)}`,
    { credentials: 'include', cache: 'no-store', ...options },
  );
}

/** Fetch a shared map by the sharer's handle. Resolves to `null` when nothing is shared (404). */
export async function fetchPublicNetworkMapShare(
  config: SifaApiConfig,
  handle: string,
  graph: NetworkMapGraph,
  options: NetworkMapShareOptions = {},
): Promise<PublicNetworkMapShare | null> {
  return apiFetchOrNull<PublicNetworkMapShare>(
    config,
    `/api/network-map/share/by-handle/${encodeIdentifier(handle)}/${encodeURIComponent(graph)}`,
    options,
  );
}

/**
 * Absolute, cache-busted URL of a shared map PNG. The `imageUrl` the API
 * returns already carries a `?v=` version query; use this only when building
 * the URL yourself.
 */
export function networkMapShareImageUrl(
  baseUrl: string,
  handle: string,
  graph: NetworkMapGraph,
  updatedAt: string,
): string {
  return `${baseUrl}/api/network-map/share/by-handle/${encodeIdentifier(handle)}/${graph}/image.png?v=${encodeURIComponent(updatedAt)}`;
}

/** Details about one person on the viewer's map, shown when the viewer selects them. */
export interface NetworkMapPersonCard {
  did: string;
  /** `null` when neither Sifa nor Bluesky knows the person. */
  handle: string | null;
  /** Follower counts per network; `null` when unknown or not applicable. */
  followers: { bluesky: number | null; sifa: number; tangled: number | null };
  /** Whether they have a Sifa profile page. */
  sifaProfile: boolean;
}

/** Fetch the person card of someone on the viewer's map. */
export async function fetchNetworkMapPerson(
  config: SifaApiConfig,
  did: string,
  options: NetworkMapShareOptions = {},
): Promise<NetworkMapPersonCard> {
  return apiFetch<NetworkMapPersonCard>(
    config,
    `/api/network-map/person/${encodeIdentifier(did)}`,
    { credentials: 'include', ...options },
  );
}
