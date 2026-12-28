// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type SifaApiConfig } from '../client.js';
import { SifaProvider } from '../config.js';
import { sifaQueryKeys } from '../keys.js';
import {
  useCreateTool,
  useDeclineTools,
  useDismissToolSuggestion,
  useLinkTool,
  useMyTools,
  useResolveToolUrl,
  useToolSearch,
  useToolSuggestions,
  useUnlinkTool,
} from './use-tools.js';

function makeWrapper(fetchImpl: typeof fetch, config: SifaApiConfig) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <SifaProvider config={{ ...config, fetch: fetchImpl }}>{children}</SifaProvider>
    </QueryClientProvider>
  );
  return { Wrapper, queryClient };
}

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

function callCount(fetchImpl: typeof fetch): number {
  return (fetchImpl as unknown as { mock: { calls: unknown[] } }).mock.calls.length;
}

const thing = { id: 'abc', name: 'Figma', kind: 'software', domain: null, description: null };
const target = { collection: 'id.sifa.profile.skill' as const, rkey: 's1' };

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('useMyTools', () => {
  it('loads the member tools', async () => {
    const fetchImpl = jsonFetch({ items: [] });
    const { Wrapper } = makeWrapper(fetchImpl, baseConfig);
    const { result } = renderHook(() => useMyTools(), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getCall(fetchImpl)[0]).toBe('https://api.example/api/tools/mine');
  });
});

describe('useToolSearch', () => {
  it('does not fetch for a blank query', async () => {
    const fetchImpl = jsonFetch({ results: [], degraded: false });
    const { Wrapper } = makeWrapper(fetchImpl, baseConfig);
    renderHook(() => useToolSearch('  ', { debounceMs: 5 }), { wrapper: Wrapper });
    await new Promise((r) => setTimeout(r, 30));
    expect(callCount(fetchImpl)).toBe(0);
  });

  it('debounces keystrokes into one request and passes degraded through', async () => {
    const fetchImpl = jsonFetch({ results: [thing], degraded: true });
    const { Wrapper } = makeWrapper(fetchImpl, baseConfig);
    const { result, rerender } = renderHook(
      ({ q }: { q: string }) => useToolSearch(q, { debounceMs: 20 }),
      { wrapper: Wrapper, initialProps: { q: '' } },
    );
    rerender({ q: 'f' });
    rerender({ q: 'fi' });
    rerender({ q: 'fig' });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(callCount(fetchImpl)).toBe(1);
    expect(getCall(fetchImpl)[0]).toBe('https://api.example/api/tools/search?q=fig');
    expect(result.current.data?.degraded).toBe(true);
  });
});

describe('useResolveToolUrl', () => {
  it('stays idle until a url is given, then resolves it', async () => {
    const fetchImpl = jsonFetch({ result: thing, degraded: false });
    const { Wrapper } = makeWrapper(fetchImpl, baseConfig);
    const idle = renderHook(() => useResolveToolUrl(''), { wrapper: Wrapper });
    expect(idle.result.current.fetchStatus).toBe('idle');

    const { result } = renderHook(() => useResolveToolUrl('https://figma.com'), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.result?.id).toBe('abc');
  });
});

describe('useCreateTool', () => {
  it('invalidates the profile and my tools on success', async () => {
    const fetchImpl = jsonFetch({ rkey: '3k1', uri: 'at://did:plc:x/is.using.item/3k1' }, 201);
    const { Wrapper, queryClient } = makeWrapper(fetchImpl, baseConfig);
    const spy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useCreateTool('did:plc:x'), { wrapper: Wrapper });
    await act(async () => {
      const r = await result.current.mutateAsync({ name: 'Figma' });
      expect(r).toEqual({ success: true, rkey: '3k1', uri: 'at://did:plc:x/is.using.item/3k1' });
    });
    const keys = spy.mock.calls.map((c) => c[0]?.queryKey);
    expect(keys).toContainEqual(sifaQueryKeys.profile.byHandle('did:plc:x'));
    expect(keys).toContainEqual(sifaQueryKeys.tools.mine());
  });

  it('surfaces scope_insufficient and item_limit without invalidating', async () => {
    const scope = jsonFetch(
      { error: 'scope_insufficient', requiredScope: 'repo:is.using.item' },
      403,
    );
    const a = makeWrapper(scope, baseConfig);
    const spyA = vi.spyOn(a.queryClient, 'invalidateQueries');
    const hookA = renderHook(() => useCreateTool('x'), { wrapper: a.Wrapper });
    await act(async () => {
      const r = await hookA.result.current.mutateAsync({ name: 'Figma' });
      expect(r).toMatchObject({ success: false, reason: 'scope_insufficient' });
    });
    expect(spyA).not.toHaveBeenCalled();

    const limit = jsonFetch({ error: 'item_limit', message: 'Too many tools' }, 409);
    const b = makeWrapper(limit, baseConfig);
    const hookB = renderHook(() => useCreateTool('x'), { wrapper: b.Wrapper });
    await act(async () => {
      const r = await hookB.result.current.mutateAsync({ name: 'Figma' });
      expect(r).toMatchObject({ success: false, reason: 'item_limit' });
    });
  });

  it('still invalidates when the caller supplies onSuccess', async () => {
    const fetchImpl = jsonFetch({ rkey: '3k1', uri: 'u' }, 201);
    const { Wrapper, queryClient } = makeWrapper(fetchImpl, baseConfig);
    const spy = vi.spyOn(queryClient, 'invalidateQueries');
    const onSuccess = vi.fn();
    const { result } = renderHook(() => useCreateTool('x', { onSuccess }), { wrapper: Wrapper });
    await act(async () => {
      await result.current.mutateAsync({ name: 'Figma' });
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalled();
  });
});

describe('useLinkTool / useUnlinkTool', () => {
  it('link POSTs and invalidates the profile', async () => {
    const fetchImpl = jsonFetch({ ok: true });
    const { Wrapper, queryClient } = makeWrapper(fetchImpl, baseConfig);
    const spy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useLinkTool('did:plc:x'), { wrapper: Wrapper });
    await act(async () => {
      await result.current.mutateAsync({ itemRkey: '3k1', target });
    });
    expect(getCall(fetchImpl)[0]).toBe('https://api.example/api/tools/3k1/links');
    expect(spy.mock.calls.map((c) => c[0]?.queryKey)).toContainEqual(
      sifaQueryKeys.profile.byHandle('did:plc:x'),
    );
  });

  it('unlink DELETEs and does not invalidate on failure', async () => {
    const fetchImpl = jsonFetch({ error: 'NotFound' }, 404);
    const { Wrapper, queryClient } = makeWrapper(fetchImpl, baseConfig);
    const spy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useUnlinkTool('did:plc:x'), { wrapper: Wrapper });
    await act(async () => {
      const r = await result.current.mutateAsync({ itemRkey: '3k1', target });
      expect(r.success).toBe(false);
    });
    expect(getCall(fetchImpl)[1].method).toBe('DELETE');
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('useToolSuggestions / useDismissToolSuggestion', () => {
  it('loads suggestions for an entry', async () => {
    const ref = { rkey: '3k1', name: 'Figma', iconPath: null, productUrl: null, status: 'using' };
    const fetchImpl = jsonFetch({ suggestions: [ref] });
    const { Wrapper } = makeWrapper(fetchImpl, baseConfig);
    const { result } = renderHook(() => useToolSuggestions('id.sifa.profile.project', 'p1'), {
      wrapper: Wrapper,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([ref]);
  });

  it("dismiss POSTs and refreshes that entry's suggestions", async () => {
    const fetchImpl = jsonFetch(null, 204);
    const { Wrapper, queryClient } = makeWrapper(fetchImpl, baseConfig);
    const spy = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useDismissToolSuggestion(), { wrapper: Wrapper });
    await act(async () => {
      await result.current.mutateAsync({
        collection: 'id.sifa.profile.project',
        rkey: 'p1',
        itemRkey: '3k1',
      });
    });
    expect(spy.mock.calls.map((c) => c[0]?.queryKey)).toContainEqual(
      sifaQueryKeys.tools.suggestions('id.sifa.profile.project', 'p1'),
    );
  });
});

describe('useDeclineTools', () => {
  it('POSTs the decline decision', async () => {
    const fetchImpl = jsonFetch(null, 204);
    const { Wrapper } = makeWrapper(fetchImpl, baseConfig);
    const { result } = renderHook(() => useDeclineTools(), { wrapper: Wrapper });
    await act(async () => {
      const r = await result.current.mutateAsync();
      expect(r.success).toBe(true);
    });
    expect(getCall(fetchImpl)[0]).toBe('https://api.example/api/tools/consent');
    expect(JSON.parse(getCall(fetchImpl)[1].body as string)).toEqual({ decision: 'declined' });
  });
});
