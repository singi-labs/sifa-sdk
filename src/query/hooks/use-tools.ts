'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from '@tanstack/react-query';

import { type WriteResult } from '../client.js';
import { useSifaConfig } from '../config.js';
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
  type CreateToolInput,
  type CreateToolResult,
  type DismissToolSuggestionInput,
} from '../fetchers/tools.js';
import { sifaQueryKeys } from '../keys.js';
import type {
  MyToolsResponse,
  ToolLinkTarget,
  ToolResolveUrlResponse,
  ToolSearchResponse,
  ToolSuggestion,
  ToolSuggestionCollection,
} from '../../schemas/tools.js';
import { useDebouncedValue } from './use-entity-search.js';

async function invalidateTools(
  queryClient: ReturnType<typeof useQueryClient>,
  ownerHandleOrDid: string,
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: sifaQueryKeys.profile.byHandle(ownerHandleOrDid) }),
    queryClient.invalidateQueries({ queryKey: sifaQueryKeys.tools.mine() }),
    // A link or a new tool changes what is still worth suggesting.
    queryClient.invalidateQueries({ queryKey: [...sifaQueryKeys.tools.all(), 'suggestions'] }),
  ]);
}

/** The signed-in member's own tools with their link targets, for pickers. */
export function useMyTools(
  options?: Omit<
    UseQueryOptions<
      MyToolsResponse,
      Error,
      MyToolsResponse,
      ReturnType<typeof sifaQueryKeys.tools.mine>
    >,
    'queryKey' | 'queryFn'
  >,
) {
  const config = useSifaConfig();
  return useQuery({
    queryKey: sifaQueryKeys.tools.mine(),
    queryFn: () => fetchMyTools(config),
    ...options,
  });
}

export interface UseToolSearchOptions {
  /** Debounce delay in ms (default 250). */
  debounceMs?: number;
  enabled?: boolean;
}

/**
 * Debounced catalog typeahead. Pass the raw input value; the query is debounced
 * internally and skipped while blank. `data.degraded` is true when the catalog
 * did not answer: show "add by name and URL" only.
 */
export function useToolSearch(
  query: string,
  opts: UseToolSearchOptions = {},
  queryOptions?: Omit<
    UseQueryOptions<
      ToolSearchResponse,
      Error,
      ToolSearchResponse,
      ReturnType<typeof sifaQueryKeys.tools.search>
    >,
    'queryKey' | 'queryFn' | 'enabled'
  >,
) {
  const config = useSifaConfig();
  const { debounceMs = 250, enabled = true } = opts;
  const debounced = useDebouncedValue(query.trim(), debounceMs);
  return useQuery({
    queryKey: sifaQueryKeys.tools.search(debounced),
    queryFn: () => searchTools(config, debounced),
    enabled: enabled && debounced.length > 0,
    ...queryOptions,
  });
}

/** Prefill from a pasted product URL; runs once `url` is non-empty. */
export function useResolveToolUrl(
  url: string,
  opts: { enabled?: boolean } = {},
  queryOptions?: Omit<
    UseQueryOptions<
      ToolResolveUrlResponse,
      Error,
      ToolResolveUrlResponse,
      ReturnType<typeof sifaQueryKeys.tools.resolveUrl>
    >,
    'queryKey' | 'queryFn' | 'enabled'
  >,
) {
  const config = useSifaConfig();
  const trimmed = url.trim();
  return useQuery({
    queryKey: sifaQueryKeys.tools.resolveUrl(trimmed),
    queryFn: () => resolveToolUrl(config, trimmed),
    enabled: (opts.enabled ?? true) && trimmed.length > 0,
    ...queryOptions,
  });
}

/**
 * Add a tool, optionally linked to a Sifa record in the same write. The result
 * carries a typed `reason` on failure: `scope_insufficient` (start the tools
 * re-auth), `item_limit` or `failed`.
 */
export function useCreateTool(
  ownerHandleOrDid: string,
  options?: Omit<UseMutationOptions<CreateToolResult, Error, CreateToolInput>, 'mutationFn'>,
) {
  const config = useSifaConfig();
  const queryClient = useQueryClient();
  return useMutation({
    // Spread first so a caller's onSuccess cannot drop the invalidation (#453).
    ...options,
    mutationFn: (input: CreateToolInput) => createTool(config, input),
    onSuccess: async (result, variables, onMutateResult, context) => {
      if (result.success) await invalidateTools(queryClient, ownerHandleOrDid);
      await options?.onSuccess?.(result, variables, onMutateResult, context);
    },
  });
}

/** Variables for {@link useLinkTool} and {@link useUnlinkTool}. */
export interface ToolLinkVariables {
  /** rkey of the tool. */
  itemRkey: string;
  target: ToolLinkTarget;
}

/** Link an existing tool to a Sifa record. */
export function useLinkTool(
  ownerHandleOrDid: string,
  options?: Omit<UseMutationOptions<WriteResult, Error, ToolLinkVariables>, 'mutationFn'>,
) {
  const config = useSifaConfig();
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: ({ itemRkey, target }: ToolLinkVariables) => linkTool(config, itemRkey, target),
    onSuccess: async (result, variables, onMutateResult, context) => {
      if (result.success) await invalidateTools(queryClient, ownerHandleOrDid);
      await options?.onSuccess?.(result, variables, onMutateResult, context);
    },
  });
}

/** Remove a link; the tool stays. */
export function useUnlinkTool(
  ownerHandleOrDid: string,
  options?: Omit<UseMutationOptions<WriteResult, Error, ToolLinkVariables>, 'mutationFn'>,
) {
  const config = useSifaConfig();
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: ({ itemRkey, target }: ToolLinkVariables) => unlinkTool(config, itemRkey, target),
    onSuccess: async (result, variables, onMutateResult, context) => {
      if (result.success) await invalidateTools(queryClient, ownerHandleOrDid);
      await options?.onSuccess?.(result, variables, onMutateResult, context);
    },
  });
}

/** Tools suggested for a project, education or involvement entry (owner only). */
export function useToolSuggestions(
  collection: ToolSuggestionCollection,
  rkey: string,
  opts: { enabled?: boolean } = {},
  queryOptions?: Omit<
    UseQueryOptions<
      ToolSuggestion[],
      Error,
      ToolSuggestion[],
      ReturnType<typeof sifaQueryKeys.tools.suggestions>
    >,
    'queryKey' | 'queryFn' | 'enabled'
  >,
) {
  const config = useSifaConfig();
  return useQuery({
    queryKey: sifaQueryKeys.tools.suggestions(collection, rkey),
    queryFn: () => fetchToolSuggestions(config, { collection, rkey }),
    enabled: (opts.enabled ?? true) && rkey.length > 0,
    ...queryOptions,
  });
}

/** Stop suggesting a tool for an entry; refreshes the suggestion lists. */
export function useDismissToolSuggestion(
  options?: Omit<UseMutationOptions<WriteResult, Error, DismissToolSuggestionInput>, 'mutationFn'>,
) {
  const config = useSifaConfig();
  const queryClient = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: (input: DismissToolSuggestionInput) => dismissToolSuggestion(config, input),
    onSuccess: async (result, variables, onMutateResult, context) => {
      if (result.success) {
        await queryClient.invalidateQueries({
          queryKey: sifaQueryKeys.tools.suggestions(variables.collection, variables.rkey),
        });
      }
      await options?.onSuccess?.(result, variables, onMutateResult, context);
    },
  });
}

/** Record "not now" on the tools permission pre-screen. */
export function useDeclineTools(
  options?: Omit<UseMutationOptions<WriteResult, Error, void>, 'mutationFn'>,
) {
  const config = useSifaConfig();
  return useMutation({
    ...options,
    mutationFn: () => declineTools(config),
  });
}
