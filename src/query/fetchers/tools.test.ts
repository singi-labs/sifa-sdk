import { describe, expect, it, vi } from 'vitest';

import { type SifaApiConfig } from '../client.js';
import {
  createTool,
  declineTools,
  dismissToolSuggestion,
  fetchMyTools,
  fetchToolSuggestions,
  linkTool,
  resolveToolUrl,
  searchTools,
  unlinkTool,
} from './tools.js';

const baseConfig: SifaApiConfig = { baseUrl: 'https://api.example' };

function jsonFetch(body: unknown, status = 200): typeof fetch {
  return vi.fn(() =>
    Promise.resolve(
      status === 204
        ? new Response(null, { status })
        : new Response(JSON.stringify(body), { status }),
    ),
  );
}

function getCall(fetchImpl: typeof fetch, index = 0): [string, RequestInit] {
  const calls = (fetchImpl as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls;
  return calls[index]!;
}

const thing = {
  id: 'abc',
  name: 'Figma',
  kind: 'software',
  domain: 'figma.com',
  description: null,
};

describe('createTool', () => {
  it('POSTs the body and returns rkey and uri on 201', async () => {
    const fetchImpl = jsonFetch({ rkey: '3k1', uri: 'at://did:plc:x/is.using.item/3k1' }, 201);
    const result = await createTool(
      { ...baseConfig, fetch: fetchImpl },
      { name: 'Figma', link: { collection: 'id.sifa.profile.skill', rkey: 's1' } },
    );
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/tools');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(init.body as string)).toEqual({
      name: 'Figma',
      link: { collection: 'id.sifa.profile.skill', rkey: 's1' },
    });
    expect(result).toEqual({ success: true, rkey: '3k1', uri: 'at://did:plc:x/is.using.item/3k1' });
  });

  it('types a 403 scope_insufficient with the required scope', async () => {
    const fetchImpl = jsonFetch(
      {
        error: 'scope_insufficient',
        message: 'needs permission',
        requiredScope: 'repo:is.using.item',
      },
      403,
    );
    const result = await createTool({ ...baseConfig, fetch: fetchImpl }, { name: 'Figma' });
    expect(result).toMatchObject({
      success: false,
      reason: 'scope_insufficient',
      requiredScope: 'repo:is.using.item',
      status: 403,
    });
  });

  it('types a 409 item_limit', async () => {
    const fetchImpl = jsonFetch({ error: 'item_limit', message: 'Too many tools' }, 409);
    const result = await createTool({ ...baseConfig, fetch: fetchImpl }, { name: 'Figma' });
    expect(result).toMatchObject({ success: false, reason: 'item_limit', status: 409 });
  });

  it('maps other failures to reason failed with the issues', async () => {
    const fetchImpl = jsonFetch(
      { error: 'ValidationError', issues: [{ path: ['name'], message: 'bad' }] },
      400,
    );
    const result = await createTool({ ...baseConfig, fetch: fetchImpl }, { name: '' });
    expect(result).toMatchObject({
      success: false,
      reason: 'failed',
      status: 400,
      issues: [{ path: ['name'], message: 'bad' }],
    });
  });

  it('reports a network error as failed', async () => {
    const fetchImpl = vi.fn(() =>
      Promise.reject(new TypeError('offline')),
    ) as unknown as typeof fetch;
    const result = await createTool({ ...baseConfig, fetch: fetchImpl }, { name: 'x' });
    expect(result).toMatchObject({ success: false, reason: 'failed', error: 'Network error' });
  });
});

describe('linkTool / unlinkTool', () => {
  it('POSTs the target to the tool links route', async () => {
    const fetchImpl = jsonFetch({ ok: true });
    const result = await linkTool({ ...baseConfig, fetch: fetchImpl }, '3k1', {
      collection: 'id.sifa.profile.project',
      rkey: 'p1',
    });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/tools/3k1/links');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      collection: 'id.sifa.profile.project',
      rkey: 'p1',
    });
    expect(result.success).toBe(true);
  });

  it('DELETEs the path-addressed link and encodes segments', async () => {
    const fetchImpl = jsonFetch({ ok: true });
    await unlinkTool({ ...baseConfig, fetch: fetchImpl }, '3k1', {
      collection: 'id.sifa.profile.skill',
      rkey: 's/1',
    });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/tools/3k1/links/id.sifa.profile.skill/s%2F1');
    expect(init.method).toBe('DELETE');
  });
});

describe('reads', () => {
  it('fetchMyTools GETs /api/tools/mine with credentials', async () => {
    const fetchImpl = jsonFetch({ items: [] });
    const result = await fetchMyTools({ ...baseConfig, fetch: fetchImpl });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/tools/mine');
    expect(init.credentials).toBe('include');
    expect(result).toEqual({ items: [] });
  });

  it('searchTools passes q and keeps degraded; blank input skips the network', async () => {
    const fetchImpl = jsonFetch({ results: [thing], degraded: true });
    const result = await searchTools({ ...baseConfig, fetch: fetchImpl }, ' fig ma ');
    expect(getCall(fetchImpl)[0]).toBe('https://api.example/api/tools/search?q=fig+ma');
    expect(result.degraded).toBe(true);

    const idle = jsonFetch({});
    expect(await searchTools({ ...baseConfig, fetch: idle }, '  ')).toEqual({
      results: [],
      degraded: false,
    });
    expect((idle as unknown as { mock: { calls: unknown[] } }).mock.calls).toHaveLength(0);
  });

  it('resolveToolUrl passes the url and parses the result', async () => {
    const fetchImpl = jsonFetch({ result: thing, degraded: false });
    const result = await resolveToolUrl({ ...baseConfig, fetch: fetchImpl }, 'https://figma.com');
    expect(getCall(fetchImpl)[0]).toBe(
      'https://api.example/api/tools/resolve-url?url=https%3A%2F%2Ffigma.com',
    );
    expect(result.result?.id).toBe('abc');
  });

  it('rejects a malformed search payload', async () => {
    const fetchImpl = jsonFetch({ results: 'nope' });
    await expect(searchTools({ ...baseConfig, fetch: fetchImpl }, 'x')).rejects.toThrow();
  });

  it('fetchToolSuggestions sends collection and rkey and returns the list', async () => {
    const ref = { rkey: '3k1', name: 'Figma', iconPath: null, productUrl: null, status: 'using' };
    const fetchImpl = jsonFetch({ suggestions: [ref] });
    const result = await fetchToolSuggestions(
      { ...baseConfig, fetch: fetchImpl },
      {
        collection: 'id.sifa.profile.project',
        rkey: 'p1',
      },
    );
    expect(getCall(fetchImpl)[0]).toBe(
      'https://api.example/api/tools/suggestions?collection=id.sifa.profile.project&rkey=p1',
    );
    expect(result).toEqual([ref]);
  });
});

describe('declineTools / dismissToolSuggestion', () => {
  it('POSTs the decline decision as JSON and treats 204 as success', async () => {
    const fetchImpl = jsonFetch(null, 204);
    const result = await declineTools({ ...baseConfig, fetch: fetchImpl });
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/tools/consent');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({ decision: 'declined' });
    expect(result.success).toBe(true);
  });

  it('POSTs the dismissal', async () => {
    const fetchImpl = jsonFetch(null, 204);
    const result = await dismissToolSuggestion(
      { ...baseConfig, fetch: fetchImpl },
      {
        collection: 'id.sifa.profile.education',
        rkey: 'e1',
        itemRkey: '3k1',
      },
    );
    const [url, init] = getCall(fetchImpl);
    expect(url).toBe('https://api.example/api/tools/suggestions/dismiss');
    expect(JSON.parse(init.body as string)).toEqual({
      collection: 'id.sifa.profile.education',
      rkey: 'e1',
      itemRkey: '3k1',
    });
    expect(result.success).toBe(true);
  });
});
