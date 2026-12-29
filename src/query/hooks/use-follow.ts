'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type UseInfiniteQueryOptions,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';

import { type WriteResult } from '../client.js';
import { useSifaConfig } from '../config.js';
import {
  fetchFollowing,
  fetchFollowingFeed,
  fetchFollowingFeedVersion,
  type FollowingFeedVersion,
  followUser,
  getFollowers,
  getFollowing,
  unfollowUser,
  type FetchFollowListOptions,
  type FetchFollowingFeedOptions,
  type FollowListPage,
  type FollowProfile,
  type FollowUserResult,
  type FollowingResponse,
} from '../fetchers/follow.js';
import type { FollowingFeedResponse } from '../fetchers/follow.js';
import { sifaQueryKeys } from '../keys.js';
import type { FollowSourceId } from '../../taxonomy/follow-sources.js';

/**
 * Legacy "people I follow" query. Kept as-is for back-compat with sifa-web
 * call sites that pre-date the V5 feed work. New code should use
 * {@link useFollowingList} (paginated per-profile) or
 * {@link useFollowingFeed} (V5 feed).
 */
export function useFollowing(
  opts: { source?: FollowSourceId; cursor?: string; limit?: number } = {},
  options?: Omit<
    UseQueryOptions<
      FollowingResponse,
      Error,
      FollowingResponse,
      ReturnType<typeof sifaQueryKeys.follow.following>
    >,
    'queryKey' | 'queryFn'
  >,
) {
  const config = useSifaConfig();
  return useQuery({
    queryKey: sifaQueryKeys.follow.following(opts as Record<string, unknown>),
    queryFn: () => fetchFollowing(config, opts),
    ...options,
  });
}

/** Variables for {@link useFollow}. */
export interface FollowVariables {
  handle: string;
  /** Server-resolved DID of the subject, when known. Used for optimistic cache writes. */
  subjectDid?: string;
  /** Optional Sifa-only "why I followed" note (max 200 graphemes). */
  note?: string;
}

/** Variables for {@link useUnfollow}. */
export interface UnfollowVariables {
  handle: string;
}

/**
 * Mutation hook for following a handle. Optimistically marks the
 * follow-state cache as `true` and rolls back on failure (per
 * sifa-api#673 TR8 / iter-1 plan TR8). Invalidates the followers /
 * following lists and the V5 feed on success so they refetch.
 *
 * Optimistic cache entry: `sifaQueryKeys.follow.followers(handle)`
 * receives the viewer prepended to the list shape; the optimistic update
 * is intentionally conservative — it only flips per-handle state and
 * doesn't try to invent rich `FollowProfile` fields.
 */
export function useFollow(
  options?: Omit<UseMutationOptions<FollowUserResult, Error, FollowVariables>, 'mutationFn'>,
) {
  const config = useSifaConfig();
  const queryClient = useQueryClient();
  return useMutation({
    // Spread first: a consumer-supplied handler would otherwise replace the
    // one below and silently drop cache invalidation (#453).
    ...options,
    mutationFn: ({ handle, note }: FollowVariables) => followUser(config, handle, { note }),
    onSuccess: async (result, variables, onMutateResult, context) => {
      if (result.success) {
        await queryClient.invalidateQueries({ queryKey: sifaQueryKeys.follow.all() });
      }
      await options?.onSuccess?.(result, variables, onMutateResult, context);
    },
    onError: async (error, variables, onMutateResult, context) => {
      // Rollback: refetch the affected lists so stale optimistic state is reset.
      await queryClient.invalidateQueries({ queryKey: sifaQueryKeys.follow.all() });
      await options?.onError?.(error, variables, onMutateResult, context);
    },
  });
}

/**
 * Mutation hook for unfollowing a handle. Optimistic + rollback mirror
 * of {@link useFollow}.
 */
export function useUnfollow(
  options?: Omit<UseMutationOptions<WriteResult, Error, UnfollowVariables>, 'mutationFn'>,
) {
  const config = useSifaConfig();
  const queryClient = useQueryClient();
  return useMutation({
    // Spread first: a consumer-supplied handler would otherwise replace the
    // one below and silently drop cache invalidation (#453).
    ...options,
    mutationFn: ({ handle }: UnfollowVariables) => unfollowUser(config, handle),
    onSuccess: async (result, variables, onMutateResult, context) => {
      if (result.success) {
        await queryClient.invalidateQueries({ queryKey: sifaQueryKeys.follow.all() });
      }
      await options?.onSuccess?.(result, variables, onMutateResult, context);
    },
    onError: async (error, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: sifaQueryKeys.follow.all() });
      await options?.onError?.(error, variables, onMutateResult, context);
    },
  });
}

/** Infinite-query hook for `handle`'s followers list. */
export function useFollowers(
  handle: string,
  opts: Omit<FetchFollowListOptions, 'cursor'> = {},
  options?: Omit<
    UseInfiniteQueryOptions<
      FollowListPage,
      Error,
      InfiniteData<FollowListPage>,
      ReturnType<typeof sifaQueryKeys.follow.followers>,
      string | undefined
    >,
    'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
  >,
) {
  const config = useSifaConfig();
  return useInfiniteQuery({
    queryKey: sifaQueryKeys.follow.followers(handle),
    queryFn: ({ pageParam }) => getFollowers(config, handle, { ...opts, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage: FollowListPage) => lastPage.cursor ?? undefined,
    enabled: handle.length > 0,
    ...options,
  });
}

/** Infinite-query hook for who `handle` follows. */
export function useFollowingList(
  handle: string,
  opts: Omit<FetchFollowListOptions, 'cursor'> = {},
  options?: Omit<
    UseInfiniteQueryOptions<
      FollowListPage,
      Error,
      InfiniteData<FollowListPage>,
      ReturnType<typeof sifaQueryKeys.follow.followingOf>,
      string | undefined
    >,
    'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
  >,
) {
  const config = useSifaConfig();
  return useInfiniteQuery({
    queryKey: sifaQueryKeys.follow.followingOf(handle),
    queryFn: ({ pageParam }) => getFollowing(config, handle, { ...opts, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage: FollowListPage) => lastPage.cursor ?? undefined,
    enabled: handle.length > 0,
    ...options,
  });
}

/**
 * Infinite-query hook for the V5 home feed (authenticated viewer).
 *
 * The viewer's cross-app following feed: what OTHER apps their connections use.
 * See {@link fetchFollowingFeed}. v1 is a finite first page (no infinite scroll
 * yet). The native app must set `config.getAuthToken`; web uses its cookie.
 */
export function useFollowingFeed(
  opts: FetchFollowingFeedOptions = {},
  options?: Omit<
    UseQueryOptions<
      FollowingFeedResponse,
      Error,
      FollowingFeedResponse,
      ReturnType<typeof sifaQueryKeys.follow.feed>
    >,
    'queryKey' | 'queryFn'
  >,
) {
  const config = useSifaConfig();
  return useQuery({
    // `app` is part of the key: each source tab is its own cache entry, so
    // switching tabs does not serve the previous tab's items.
    queryKey: sifaQueryKeys.follow.feed({
      limit: opts.limit,
      includeBluesky: opts.includeBluesky,
      app: opts.app,
    }),
    // A failed request is an error, not an empty feed: React Query retries it,
    // and the client can tell "could not load" from "nothing yet".
    queryFn: async () => {
      const feed = await fetchFollowingFeed(config, opts);
      if (!feed) throw new Error('Following feed unavailable');
      return feed;
    },
    ...options,
  });
}

/**
 * When the cached following feed for the same query was built, and a
 * fingerprint of its items (or null). Poll it while a `stale` feed is shown,
 * e.g. with `refetchInterval`, and offer the newer feed once
 * {@link isNewerFollowingFeed} is true.
 */
export function useFollowingFeedVersion(
  opts: FetchFollowingFeedOptions = {},
  options?: Omit<
    UseQueryOptions<
      FollowingFeedVersion | null,
      Error,
      FollowingFeedVersion | null,
      ReturnType<typeof sifaQueryKeys.follow.feedVersion>
    >,
    'queryKey' | 'queryFn'
  >,
) {
  const config = useSifaConfig();
  return useQuery({
    queryKey: sifaQueryKeys.follow.feedVersion({
      limit: opts.limit,
      includeBluesky: opts.includeBluesky,
      app: opts.app,
    }),
    queryFn: () => fetchFollowingFeedVersion(config, opts),
    ...options,
  });
}

// Re-export for convenience so consumers only need one import path for the type.
export type { FollowProfile };
