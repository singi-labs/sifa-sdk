import { describe, expect, it } from 'vitest';

import {
  FOLLOW_SOURCES,
  FOLLOW_SOURCE_IDS,
  IMPORTED_FOLLOW_SOURCE_IDS,
  NETWORK_MAP_GRAPHS,
  followSourceLabel,
  getFollowSource,
  isFollowSourceId,
  isNetworkMapGraph,
} from './index.js';
import { NETWORK_MAP_GRAPHS as QUERY_NETWORK_MAP_GRAPHS } from '../query/fetchers/network-map.js';

describe('follow sources registry', () => {
  it('lists the sources in display order', () => {
    expect(FOLLOW_SOURCE_IDS).toEqual(['sifa', 'bluesky', 'tangled', 'standard-site', 'youandme']);
  });

  it('keys every entry by its own id', () => {
    for (const id of FOLLOW_SOURCE_IDS) expect(FOLLOW_SOURCES[id].id).toBe(id);
  });

  it('labels each source', () => {
    expect(FOLLOW_SOURCE_IDS.map((id) => followSourceLabel(id))).toEqual([
      'Sifa',
      'Bluesky',
      'Tangled',
      'Publications',
      'Met in person',
    ]);
  });

  it('falls back to the raw id for a source this SDK version does not know', () => {
    expect(followSourceLabel('grain')).toBe('grain');
    expect(followSourceLabel('toString')).toBe('toString');
  });

  it('recognises only own keys as ids', () => {
    expect(isFollowSourceId('tangled')).toBe(true);
    expect(isFollowSourceId('constructor')).toBe(false);
    expect(getFollowSource('constructor')).toBeUndefined();
  });

  it('marks only Sifa follows as native', () => {
    expect(FOLLOW_SOURCE_IDS.filter((id) => FOLLOW_SOURCES[id].native)).toEqual(['sifa']);
  });

  it('lists the imported sources that feed suggestions', () => {
    expect(IMPORTED_FOLLOW_SOURCE_IDS).toEqual(['bluesky', 'tangled', 'standard-site', 'youandme']);
  });

  it('describes where each source finds the followed account', () => {
    expect(FOLLOW_SOURCES.sifa.collections).toEqual([
      { nsid: 'id.sifa.graph.follow', subject: { kind: 'field', field: 'subject' } },
    ]);
    expect(FOLLOW_SOURCES.bluesky.collections).toEqual([
      { nsid: 'app.bsky.graph.follow', subject: { kind: 'field', field: 'subject' } },
    ]);
    // Tangled 1.0 keys the followed DID as the record key; the old
    // namespace stays readable for accounts Tangled has not migrated.
    expect(FOLLOW_SOURCES.tangled.collections).toEqual([
      { nsid: 'org.tangled.graph.follow', subject: { kind: 'rkey' } },
      {
        nsid: 'sh.tangled.graph.follow',
        subject: { kind: 'field', field: 'subject' },
        legacy: true,
      },
    ]);
    // A subscription points at a publication; the followed account is its owner.
    // Leaflet's own records predate standard.site and are read alongside it.
    expect(FOLLOW_SOURCES['standard-site'].collections).toEqual([
      {
        nsid: 'site.standard.graph.subscription',
        subject: { kind: 'uriAuthority', field: 'publication' },
      },
      {
        nsid: 'pub.leaflet.graph.subscription',
        subject: { kind: 'uriAuthority', field: 'publication' },
      },
    ]);
    expect(FOLLOW_SOURCES.youandme.collections).toEqual([
      { nsid: 'at.youandme.connection', subject: { kind: 'field', field: 'subject' } },
    ]);
  });

  it('describes how each source ingests and relates', () => {
    expect(FOLLOW_SOURCE_IDS.map((id) => FOLLOW_SOURCES[id].ingest)).toEqual([
      'firehose',
      'pds-import',
      'pds-import',
      'pds-import',
      'pds-import',
    ]);
    expect(FOLLOW_SOURCE_IDS.map((id) => FOLLOW_SOURCES[id].relation)).toEqual([
      'follow',
      'follow',
      'follow',
      'subscription',
      'connection',
    ]);
  });
});

describe('network map graphs', () => {
  it('derives the graphs from the sources that can be a map', () => {
    // You & Me connections are too few per person to draw a map from.
    expect(NETWORK_MAP_GRAPHS).toEqual(['sifa', 'bluesky', 'tangled', 'standard-site']);
    expect(isNetworkMapGraph('youandme')).toBe(false);
    expect(isNetworkMapGraph('bluesky')).toBe(true);
    expect(isNetworkMapGraph('grain')).toBe(false);
  });

  it('keeps the export the query layer has always had', () => {
    expect(QUERY_NETWORK_MAP_GRAPHS).toEqual(NETWORK_MAP_GRAPHS);
  });

  it('keeps today’s switcher behaviour per graph', () => {
    expect(FOLLOW_SOURCES.sifa.map).toEqual({
      alwaysShown: true,
      autoBuild: true,
      liveFetch: false,
    });
    expect(FOLLOW_SOURCES.bluesky.map).toEqual({
      alwaysShown: true,
      autoBuild: false,
      liveFetch: true,
    });
    expect(FOLLOW_SOURCES.tangled.map).toEqual({
      alwaysShown: false,
      autoBuild: false,
      liveFetch: false,
    });
    expect(FOLLOW_SOURCES['standard-site'].map).toEqual({
      alwaysShown: false,
      autoBuild: false,
      liveFetch: false,
    });
    expect(FOLLOW_SOURCES.youandme.map).toBeNull();
  });
});
