import { describe, expect, it, vi } from 'vitest';

import { type SifaApiConfig } from '../client.js';
import {
  checkNetworkMapJobStatus,
  deleteNetworkMapGroupName,
  fetchNetworkMapGroupNames,
  saveNetworkMapGroupName,
  fetchNetworkMapPerson,
  fetchNetworkMapShareStatus,
  fetchPublicNetworkMapShare,
  networkMapShareImageUrl,
  shareNetworkMap,
  unshareNetworkMap,
  fetchNetworkMap,
  fetchNetworkMapGraphs,
  NETWORK_MAP_GRAPHS,
  initiateNetworkMapGeneration,
  isNetworkMapResponse,
  type NetworkMapGenerationJob,
  type NetworkMapResponse,
} from './network-map.js';

const baseConfig: SifaApiConfig = { baseUrl: 'https://api.example' };

function jsonFetch(body: unknown, status = 200): typeof fetch {
  return vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status })));
}

function getCall(fetchImpl: typeof fetch, index = 0): [string, RequestInit] {
  const calls = (fetchImpl as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls;
  return calls[index]!;
}

const sampleResponse: NetworkMapResponse = {
  version: 2,
  generatedAt: '2026-05-20T00:00:00.000Z',
  expiresAt: '2026-05-27T00:00:00.000Z',
  viewer: {
    did: 'did:plc:me',
    handle: 'me.test',
    displayName: 'Me',
    avatar: 'bafkreigh2akiscaildcqabsyg3dfr6chu3fgpregiymsck7e7aqa4s52zy',
  },
  centreRadius: 70,
  nodes: [
    {
      did: 'did:plc:a',
      handle: 'a.test',
      displayName: 'A',
      x: -120.5,
      y: 40,
      group: 0,
      subgroup: 0,
      followsYou: true,
      links: 1,
    },
    {
      did: 'did:plc:b',
      handle: 'b.test',
      displayName: 'B',
      x: 98,
      y: -12.25,
      group: 0,
      subgroup: 1,
      followsYou: false,
      links: 1,
    },
  ],
  edges: [[0, 1, 1]],
  groups: [
    {
      id: 0,
      parent: null,
      size: 2,
      x: -11.25,
      y: 13.875,
      members: [0, 1],
      keywords: ['css', 'a11y'],
    },
  ],
  stats: { people: 2, links: 1, backboneLinks: 1, mutualLinks: 1, loose: 0 },
};

const sampleJob: NetworkMapGenerationJob = {
  jobId: 'job-1',
  did: 'did:plc:a',
  status: 'pending',
  progress: 25,
  createdAt: '2026-05-20T00:00:00.000Z',
};

describe('isNetworkMapResponse', () => {
  it('recognises a v2 map', () => {
    expect(isNetworkMapResponse(sampleResponse)).toBe(true);
  });

  it('rejects a pending job', () => {
    expect(isNetworkMapResponse({ jobId: 'job-1', status: 'pending' })).toBe(false);
  });
});

describe('initiateNetworkMapGeneration', () => {
  it('POSTs to /api/network-map/generate with credentials', async () => {
    const fetchImpl = jsonFetch({ jobId: 'job-1', status: 'pending' });
    await initiateNetworkMapGeneration({ ...baseConfig, fetch: fetchImpl });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/generate');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
  });

  it.each([
    ['a caller body', { body: { force: true } }, { force: true }],
    [
      'a caller body plus graph',
      { body: { force: true }, graph: 'bluesky' as const },
      { force: true, graph: 'bluesky' },
    ],
    [
      'an undefined caller body plus graph',
      { body: undefined, graph: 'bluesky' as const },
      { graph: 'bluesky' },
    ],
  ])('sends the merged JSON body for %s', async (_label, options, expected) => {
    const fetchImpl = jsonFetch({ jobId: 'job-1', status: 'pending' });
    await initiateNetworkMapGeneration({ ...baseConfig, fetch: fetchImpl }, options);
    const [, init] = getCall(fetchImpl);
    expect(JSON.parse(init.body as string)).toEqual(expected);
  });

  it('sends no body without options', async () => {
    const fetchImpl = jsonFetch({ jobId: 'job-1', status: 'pending' });
    await initiateNetworkMapGeneration({ ...baseConfig, fetch: fetchImpl }, { body: undefined });
    const [, init] = getCall(fetchImpl);
    expect(init.body).toBeUndefined();
  });

  it('returns a pending job payload', async () => {
    const fetchImpl = jsonFetch({ jobId: 'job-1', status: 'pending' });
    const result = await initiateNetworkMapGeneration({ ...baseConfig, fetch: fetchImpl });
    expect(result).toEqual({ jobId: 'job-1', status: 'pending' });
    expect(isNetworkMapResponse(result)).toBe(false);
  });

  it('returns a cached map payload when the backend short-circuits', async () => {
    const fetchImpl = jsonFetch(sampleResponse);
    const result = await initiateNetworkMapGeneration({ ...baseConfig, fetch: fetchImpl });
    expect(isNetworkMapResponse(result)).toBe(true);
    if (isNetworkMapResponse(result)) {
      expect(result.nodes).toHaveLength(2);
    }
  });
});

describe('checkNetworkMapJobStatus', () => {
  it('GETs /api/network-map/status/:jobId with the id encoded', async () => {
    const fetchImpl = jsonFetch(sampleJob);
    await checkNetworkMapJobStatus({ ...baseConfig, fetch: fetchImpl }, 'job/with spaces');
    const [url] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/status/job%2Fwith%20spaces');
  });

  it('returns the parsed job', async () => {
    const fetchImpl = jsonFetch(sampleJob);
    const result = await checkNetworkMapJobStatus({ ...baseConfig, fetch: fetchImpl }, 'job-1');
    expect(result).toEqual(sampleJob);
  });
});

describe('fetchNetworkMap', () => {
  it('returns null on 404', async () => {
    const fetchImpl = jsonFetch({ error: 'not_found' }, 404);
    const result = await fetchNetworkMap({ ...baseConfig, fetch: fetchImpl });
    expect(result).toBeNull();
  });

  it('returns the cached map on 200', async () => {
    const fetchImpl = jsonFetch(sampleResponse);
    const result = await fetchNetworkMap({ ...baseConfig, fetch: fetchImpl });
    expect(result).toEqual(sampleResponse);
  });

  it('hits /api/network-map with credentials and no-store cache', async () => {
    const fetchImpl = jsonFetch(sampleResponse);
    await fetchNetworkMap({ ...baseConfig, fetch: fetchImpl });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map');
    expect(init.credentials).toBe('include');
    expect(init.cache).toBe('no-store');
  });
});

describe('network map group names', () => {
  it('fetches the saved names for the current map', async () => {
    const fetchImpl = jsonFetch({ names: { '0': 'Open web', '9': 'Accessibility' } });
    const names = await fetchNetworkMapGroupNames({ ...baseConfig, fetch: fetchImpl });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/group-names');
    expect(init.credentials).toBe('include');
    expect(init.cache).toBe('no-store');
    expect(names).toEqual({ '0': 'Open web', '9': 'Accessibility' });
  });

  it('saves a name with PUT and returns the re-matched names', async () => {
    const fetchImpl = jsonFetch({ names: { '3': 'Dutch a11y' } });
    const result = await saveNetworkMapGroupName(
      { ...baseConfig, fetch: fetchImpl },
      3,
      'Dutch a11y',
      '2027-01-04T01:34:39.000Z',
    );
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/group-names/3');
    expect(init.method).toBe('PUT');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(init.body as string)).toEqual({
      name: 'Dutch a11y',
      generatedAt: '2027-01-04T01:34:39.000Z',
    });
    expect(result).toEqual({ success: true, names: { '3': 'Dutch a11y' } });
  });

  it('deletes a name with DELETE', async () => {
    const fetchImpl = jsonFetch({ names: {} });
    const result = await deleteNetworkMapGroupName(
      { ...baseConfig, fetch: fetchImpl },
      3,
      '2027-01-04T01:34:39.000Z',
    );
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe(
      'https://api.example/api/network-map/group-names/3?generatedAt=2027-01-04T01%3A34%3A39.000Z',
    );
    expect(init.method).toBe('DELETE');
    expect(result).toEqual({ success: true, names: {} });
  });

  it('reports a failed save without throwing', async () => {
    const fetchImpl = jsonFetch({ error: 'not_found' }, 404);
    const result = await saveNetworkMapGroupName(
      { ...baseConfig, fetch: fetchImpl },
      99,
      'Gone',
      '2027-01-04T01:34:39.000Z',
    );
    expect(result.success).toBe(false);
  });
});

describe('network map graphs', () => {
  it('lists the supported graphs', () => {
    expect(NETWORK_MAP_GRAPHS).toEqual(['sifa', 'bluesky', 'tangled', 'standard-site']);
  });

  it('sends no body when initiating without options', async () => {
    const fetchImpl = jsonFetch({ jobId: 'job-1', status: 'pending' });
    await initiateNetworkMapGeneration({ ...baseConfig, fetch: fetchImpl });
    expect(getCall(fetchImpl)[1].body).toBeUndefined();
  });

  it('sends graph and force in the POST body', async () => {
    const fetchImpl = jsonFetch({ jobId: 'job-1', status: 'pending' });
    await initiateNetworkMapGeneration(
      { ...baseConfig, fetch: fetchImpl },
      { graph: 'bluesky', force: true },
    );
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/generate');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ graph: 'bluesky', force: true });
  });

  it('sends only graph when force is not set', async () => {
    const fetchImpl = jsonFetch({ jobId: 'job-1', status: 'pending' });
    await initiateNetworkMapGeneration({ ...baseConfig, fetch: fetchImpl }, { graph: 'tangled' });
    expect(JSON.parse(getCall(fetchImpl)[1].body as string)).toEqual({ graph: 'tangled' });
  });

  it('adds ?graph= to fetchNetworkMap when given', async () => {
    const fetchImpl = jsonFetch(sampleResponse);
    await fetchNetworkMap({ ...baseConfig, fetch: fetchImpl }, { graph: 'tangled' });
    expect(getCall(fetchImpl)[0]).toBe('https://api.example/api/network-map?graph=tangled');
  });

  it('adds ?graph= to the group-name list', async () => {
    const fetchImpl = jsonFetch({ names: {} });
    await fetchNetworkMapGroupNames({ ...baseConfig, fetch: fetchImpl }, { graph: 'bluesky' });
    expect(getCall(fetchImpl)[0]).toBe(
      'https://api.example/api/network-map/group-names?graph=bluesky',
    );
  });

  it('adds ?graph= to the group-name PUT and keeps the body', async () => {
    const fetchImpl = jsonFetch({ names: {} });
    await saveNetworkMapGroupName(
      { ...baseConfig, fetch: fetchImpl },
      3,
      'Dutch a11y',
      '2027-01-04T01:34:39.000Z',
      { graph: 'bluesky' },
    );
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/group-names/3?graph=bluesky');
    expect(init.method).toBe('PUT');
    expect(JSON.parse(init.body as string)).toEqual({
      name: 'Dutch a11y',
      generatedAt: '2027-01-04T01:34:39.000Z',
    });
  });

  it('adds graph to the group-name DELETE query', async () => {
    const fetchImpl = jsonFetch({ names: {} });
    await deleteNetworkMapGroupName(
      { ...baseConfig, fetch: fetchImpl },
      3,
      '2027-01-04T01:34:39.000Z',
      { graph: 'tangled' },
    );
    expect(getCall(fetchImpl)[0]).toBe(
      'https://api.example/api/network-map/group-names/3?generatedAt=2027-01-04T01%3A34%3A39.000Z&graph=tangled',
    );
  });

  it('fetches the available graphs', async () => {
    const body = {
      graphs: [
        { graph: 'sifa', follows: 12, cached: true },
        { graph: 'bluesky', follows: 400, cached: false },
      ],
    };
    const fetchImpl = jsonFetch(body);
    const result = await fetchNetworkMapGraphs({ ...baseConfig, fetch: fetchImpl });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/graphs');
    expect(init.credentials).toBe('include');
    expect(result).toEqual(body);
  });
});

describe('network map share', () => {
  const share = {
    graph: 'sifa',
    url: '/p/me.test/map/sifa',
    imageUrl: '/api/network-map/share/by-handle/me.test/sifa/image.png?v=1',
    updatedAt: '2026-12-30T10:00:00.000Z',
  };

  it('shareNetworkMap PUTs raw PNG bytes with image/png and credentials', async () => {
    const fetchImpl = jsonFetch({ ...share, visible: false });
    const png = new Uint8Array([137, 80, 78, 71]);
    const result = await shareNetworkMap({ ...baseConfig, fetch: fetchImpl }, 'sifa', png);
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/share/sifa');
    expect(init.method).toBe('PUT');
    expect(init.credentials).toBe('include');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('image/png');
    expect(init.body).toBe(png);
    expect(result).toMatchObject({
      success: true,
      url: share.url,
      imageUrl: share.imageUrl,
      visible: false,
    });
  });

  it('shareNetworkMap accepts a Blob and reports failures without throwing', async () => {
    const fetchImpl = jsonFetch({ error: 'Too Large' }, 413);
    const blob = new Blob([new Uint8Array([1])], { type: 'image/png' });
    const result = await shareNetworkMap({ ...baseConfig, fetch: fetchImpl }, 'sifa', blob);
    expect(getCall(fetchImpl)[1].body).toBe(blob);
    expect(result).toMatchObject({ success: false, status: 413 });
  });

  it('unshareNetworkMap DELETEs with credentials and handles 204', async () => {
    const fetchImpl = vi.fn(() => Promise.resolve(new Response(null, { status: 204 })));
    const result = await unshareNetworkMap({ ...baseConfig, fetch: fetchImpl }, 'sifa');
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/share/sifa');
    expect(init.method).toBe('DELETE');
    expect(init.credentials).toBe('include');
    expect(result.success).toBe(true);
  });

  it('fetchNetworkMapShareStatus GETs with credentials and no-store', async () => {
    const fetchImpl = jsonFetch({ shared: true, updatedAt: share.updatedAt, visible: false });
    const status = await fetchNetworkMapShareStatus({ ...baseConfig, fetch: fetchImpl }, 'sifa');
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/share/sifa');
    expect(init.method).toBe('GET');
    expect(init.credentials).toBe('include');
    expect(init.cache).toBe('no-store');
    expect(status).toEqual({ shared: true, updatedAt: share.updatedAt, visible: false });
  });

  it('fetchPublicNetworkMapShare encodes the handle and sends no credentials', async () => {
    const body = {
      handle: 'a b.test',
      displayName: 'A',
      graph: 'sifa',
      updatedAt: share.updatedAt,
      imageUrl: share.imageUrl,
    };
    const fetchImpl = jsonFetch(body);
    const result = await fetchPublicNetworkMapShare(
      { ...baseConfig, fetch: fetchImpl },
      'a b.test',
      'sifa',
    );
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/share/by-handle/a%20b.test/sifa');
    expect(init.credentials).toBeUndefined();
    expect(result).toEqual(body);
  });

  it('fetchPublicNetworkMapShare resolves to null on 404', async () => {
    const fetchImpl = jsonFetch({ error: 'Not Found' }, 404);
    expect(
      await fetchPublicNetworkMapShare({ ...baseConfig, fetch: fetchImpl }, 'x.test', 'sifa'),
    ).toBeNull();
  });

  it('networkMapShareImageUrl builds an absolute cache-busted URL', () => {
    expect(
      networkMapShareImageUrl(
        'https://api.example',
        'a b.test',
        'sifa',
        '2026-12-30T10:00:00.000Z',
      ),
    ).toBe(
      'https://api.example/api/network-map/share/by-handle/a%20b.test/sifa/image.png?v=2026-12-30T10%3A00%3A00.000Z',
    );
  });
});

describe('fetchNetworkMapPerson', () => {
  it('GETs the encoded DID with graph and credentials', async () => {
    const card = {
      did: 'did:plc:a',
      handle: 'a.test',
      followers: { bluesky: 10, sifa: 3, tangled: null },
      sifaProfile: true,
    };
    const fetchImpl = jsonFetch(card);
    const result = await fetchNetworkMapPerson({ ...baseConfig, fetch: fetchImpl }, 'did:plc:a');
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/network-map/person/did%3Aplc%3Aa');
    expect(init.method).toBe('GET');
    expect(init.credentials).toBe('include');
    expect(result).toEqual(card);
  });

  it('throws on errors', async () => {
    const fetchImpl = jsonFetch({ error: 'Not Found' }, 404);
    await expect(
      fetchNetworkMapPerson({ ...baseConfig, fetch: fetchImpl }, 'did:plc:a'),
    ).rejects.toMatchObject({ status: 404 });
  });
});

describe('network map share edge cases', () => {
  const config = (fetchImpl: typeof fetch): SifaApiConfig => ({ ...baseConfig, fetch: fetchImpl });

  it('shareNetworkMap replaces a caller content-type header case-insensitively', async () => {
    const fetchImpl = jsonFetch({});
    await shareNetworkMap(config(fetchImpl), 'sifa', new Uint8Array([1]), {
      headers: { 'content-type': 'text/plain', 'X-Test': '1' },
    });
    expect(getCall(fetchImpl)[1].headers).toEqual({ 'Content-Type': 'image/png', 'X-Test': '1' });
  });

  it('fetchNetworkMapPerson encodes a DID once, also when pre-encoded', async () => {
    const card = {
      did: 'did:plc:a',
      handle: null,
      followers: { bluesky: null, sifa: 0, tangled: null },
      sifaProfile: false,
    };
    for (const did of ['did:plc:a', 'did%3Aplc%3Aa']) {
      const fetchImpl = jsonFetch(card);
      const result = await fetchNetworkMapPerson(config(fetchImpl), did);
      expect(getCall(fetchImpl)[0]).toBe(
        'https://api.example/api/network-map/person/did%3Aplc%3Aa',
      );
      expect(result.handle).toBeNull();
    }
  });

  it('fetchPublicNetworkMapShare encodes a DID once and allows a null displayName', async () => {
    const body = {
      handle: 'did:plc:a',
      displayName: null,
      graph: 'sifa',
      updatedAt: '2026-12-30T10:00:00.000Z',
      imageUrl: '/x.png?v=1',
    };
    for (const id of ['did:plc:a', 'did%3Aplc%3Aa']) {
      const fetchImpl = jsonFetch(body);
      const result = await fetchPublicNetworkMapShare(config(fetchImpl), id, 'sifa');
      expect(getCall(fetchImpl)[0]).toBe(
        'https://api.example/api/network-map/share/by-handle/did%3Aplc%3Aa/sifa',
      );
      expect(result?.displayName).toBeNull();
    }
  });

  it('networkMapShareImageUrl does not double-encode a pre-encoded DID', () => {
    expect(networkMapShareImageUrl('https://api.example', 'did%3Aplc%3Aa', 'sifa', '1')).toBe(
      'https://api.example/api/network-map/share/by-handle/did%3Aplc%3Aa/sifa/image.png?v=1',
    );
  });
});
