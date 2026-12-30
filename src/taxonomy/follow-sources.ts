/**
 * Follow sources -- the AT Protocol follow graphs Sifa reads, in one place.
 *
 * Sifa's own follows (`id.sifa.graph.follow`) are the only native follows:
 * they count on profiles and in search. The other sources are imported from
 * the user's PDS and feed suggestions and the network map. Lists of sources
 * in sifa-api and sifa-web are meant to derive from this registry, so that
 * adding a source is one entry here plus its ingest code.
 *
 * Only public records are read. Data-only: icons and components are consumer
 * concerns; `appId` links a source to the activity app that owns its logo.
 */

/** How the followed account is found in a record. */
export type FollowSubjectFrom =
  /** A DID in a record field, e.g. `subject`. */
  | { kind: 'field'; field: string }
  /** The DID is the record key. */
  | { kind: 'rkey' }
  /**
   * The owner of an AT-URI in a record field, e.g. a publication: the URI's
   * authority, which must be a DID (an AT-URI with a handle authority is skipped).
   */
  | { kind: 'uriAuthority'; field: string };

export interface FollowSourceCollection {
  nsid: string;
  subject: FollowSubjectFrom;
  /** Read only for accounts the app has not migrated to the current collection. */
  legacy?: boolean;
}

/**
 * - `follow`: one-way, the user follows the account.
 * - `subscription`: one-way, the user subscribes to something the account owns.
 * - `connection`: mutual, both accounts recorded it.
 */
export type FollowRelation = 'follow' | 'subscription' | 'connection';

/**
 * - `firehose`: indexed from Jetstream as records are written.
 * - `pds-import`: read from the user's PDS at login and on a manual sync.
 */
export type FollowIngest = 'firehose' | 'pds-import';

/** How a source behaves as a network map graph. */
export interface FollowSourceMap {
  /** Offered on the graph switcher even when the user has no follows in it. */
  alwaysShown: boolean;
  /** Built automatically on the first visit (fast, local data only). */
  autoBuild: boolean;
  /** The API also fetches the follows live while building, so a build is slow. */
  liveFetch: boolean;
}

export interface FollowSourceDefinition {
  label: string;
  /** Activity app registry id, for the logo. Absent for Sifa itself. */
  appId?: string;
  /** Every non-legacy collection is read and merged; `legacy` ones come last. */
  collections: readonly FollowSourceCollection[];
  relation: FollowRelation;
  /** A real Sifa follow: counts on profiles, in search and in mutuals. */
  native: boolean;
  ingest: FollowIngest;
  /** Can be a network map graph; null when it cannot. */
  map: FollowSourceMap | null;
}

const SUBJECT_FIELD = { kind: 'field', field: 'subject' } as const;

const SOURCES = {
  sifa: {
    label: 'Sifa',
    collections: [{ nsid: 'id.sifa.graph.follow', subject: SUBJECT_FIELD }],
    relation: 'follow',
    native: true,
    ingest: 'firehose',
    map: { alwaysShown: true, autoBuild: true, liveFetch: false },
  },
  bluesky: {
    label: 'Bluesky',
    appId: 'bluesky',
    collections: [{ nsid: 'app.bsky.graph.follow', subject: SUBJECT_FIELD }],
    relation: 'follow',
    native: false,
    ingest: 'pds-import',
    map: { alwaysShown: true, autoBuild: false, liveFetch: true },
  },
  tangled: {
    label: 'Tangled',
    appId: 'tangled',
    collections: [
      { nsid: 'org.tangled.graph.follow', subject: { kind: 'rkey' } },
      { nsid: 'sh.tangled.graph.follow', subject: SUBJECT_FIELD, legacy: true },
    ],
    relation: 'follow',
    native: false,
    ingest: 'pds-import',
    map: { alwaysShown: false, autoBuild: false, liveFetch: false },
  },
  'standard-site': {
    label: 'Publications',
    appId: 'standard',
    collections: [
      {
        nsid: 'site.standard.graph.subscription',
        subject: { kind: 'uriAuthority', field: 'publication' },
      },
      // Leaflet's own collection: subscriptions made before Leaflet wrote
      // standard.site records were never migrated, so both are read.
      {
        nsid: 'pub.leaflet.graph.subscription',
        subject: { kind: 'uriAuthority', field: 'publication' },
      },
    ],
    relation: 'subscription',
    native: false,
    ingest: 'pds-import',
    map: { alwaysShown: false, autoBuild: false, liveFetch: false },
  },
  youandme: {
    label: 'Met in person',
    appId: 'youandme',
    // Both people write a record naming the other; one alone is not a connection.
    collections: [{ nsid: 'at.youandme.connection', subject: SUBJECT_FIELD }],
    relation: 'connection',
    native: false,
    ingest: 'pds-import',
    map: null,
  },
} as const satisfies Record<string, FollowSourceDefinition>;

export type FollowSourceId = keyof typeof SOURCES;

export interface FollowSource extends FollowSourceDefinition {
  id: FollowSourceId;
}

/** Every source, in display order. */
export const FOLLOW_SOURCE_IDS = Object.keys(SOURCES) as FollowSourceId[];

export const FOLLOW_SOURCES = Object.fromEntries(
  FOLLOW_SOURCE_IDS.map((id) => [id, { id, ...SOURCES[id] }]),
) as { readonly [K in FollowSourceId]: (typeof SOURCES)[K] & { id: K } };

export function isFollowSourceId(id: string): id is FollowSourceId {
  // Object.hasOwn, not `in`: `in` also matches inherited keys such as 'toString'.
  return Object.hasOwn(SOURCES, id);
}

export function getFollowSource(id: string): FollowSource | undefined {
  return isFollowSourceId(id) ? FOLLOW_SOURCES[id] : undefined;
}

/** Display label; a source this SDK version does not know shows its raw id. */
export function followSourceLabel(id: string): string {
  return getFollowSource(id)?.label ?? id;
}

/** Imported (non-native) sources: the follows behind "people you know elsewhere" suggestions. */
export const IMPORTED_FOLLOW_SOURCE_IDS = FOLLOW_SOURCE_IDS.filter(
  (id) => !FOLLOW_SOURCES[id].native,
);

/** Follow graphs a network map can be built from. */
export type NetworkMapGraph = {
  [K in FollowSourceId]: (typeof SOURCES)[K]['map'] extends null ? never : K;
}[FollowSourceId];

/** Sources that can be a network map graph, in display order. The API default is `sifa`. */
export const NETWORK_MAP_GRAPHS: readonly NetworkMapGraph[] = FOLLOW_SOURCE_IDS.filter(
  (id): id is NetworkMapGraph => FOLLOW_SOURCES[id].map !== null,
);

export function isNetworkMapGraph(id: string): id is NetworkMapGraph {
  return (NETWORK_MAP_GRAPHS as readonly string[]).includes(id);
}
