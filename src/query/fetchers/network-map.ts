import {
  apiFetch,
  apiFetchOrNull,
  apiWrite,
  type ApiFetchOptions,
  type SifaApiConfig,
  type WriteResult,
} from '../client.js';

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

/**
 * Kick off a personal network-map computation. The backend returns the
 * cached map immediately when fresh, otherwise it returns a job id that
 * the caller polls via `checkNetworkMapJobStatus`.
 */
export async function initiateNetworkMapGeneration(
  config: SifaApiConfig,
  options: ApiFetchOptions = {},
): Promise<NetworkMapPendingJob | NetworkMapResponse> {
  return apiFetch<NetworkMapPendingJob | NetworkMapResponse>(config, '/api/network-map/generate', {
    method: 'POST',
    credentials: 'include',
    ...options,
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

/**
 * Fetch the most recent cached network map for the authenticated user.
 * Returns `null` when no map has ever been generated (404).
 */
export async function fetchNetworkMap(
  config: SifaApiConfig,
  options: ApiFetchOptions = {},
): Promise<NetworkMapResponse | null> {
  return apiFetchOrNull<NetworkMapResponse>(config, '/api/network-map', {
    credentials: 'include',
    cache: 'no-store',
    ...options,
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
  options: ApiFetchOptions = {},
): Promise<NetworkMapGroupNames> {
  const data = await apiFetch<{ names: NetworkMapGroupNames }>(
    config,
    '/api/network-map/group-names',
    { credentials: 'include', cache: 'no-store', ...options },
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
  options: Omit<ApiFetchOptions, 'method'> = {},
): Promise<WriteResult<{ names?: NetworkMapGroupNames }>> {
  return apiWrite<{ names?: NetworkMapGroupNames }>(
    config,
    `/api/network-map/group-names/${groupId}`,
    'PUT',
    { ...options, body: { name, generatedAt } },
  );
}

/** Remove the custom name of a group on the viewer's current map (see `saveNetworkMapGroupName`). */
export async function deleteNetworkMapGroupName(
  config: SifaApiConfig,
  groupId: number,
  generatedAt: string,
  options: Omit<ApiFetchOptions, 'method'> = {},
): Promise<WriteResult<{ names?: NetworkMapGroupNames }>> {
  const query = new URLSearchParams({ generatedAt }).toString();
  return apiWrite<{ names?: NetworkMapGroupNames }>(
    config,
    `/api/network-map/group-names/${groupId}?${query}`,
    'DELETE',
    options,
  );
}
