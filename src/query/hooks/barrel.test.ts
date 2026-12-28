// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import * as Hooks from './index.js';

describe('@singi-labs/sifa-sdk/query/hooks barrel', () => {
  it('re-exports the Provider + config hook', () => {
    expect(typeof Hooks.SifaProvider).toBe('function');
    expect(typeof Hooks.useSifaConfig).toBe('function');
  });

  it('re-exports a representative sample of hooks across domains', () => {
    expect(typeof Hooks.useProfile).toBe('function');
    expect(typeof Hooks.useFollow).toBe('function');
    expect(typeof Hooks.useUnfollow).toBe('function');
    expect(typeof Hooks.useFollowers).toBe('function');
    expect(typeof Hooks.useFollowingList).toBe('function');
    expect(typeof Hooks.useFollowingFeed).toBe('function');
    expect(typeof Hooks.useMutuals).toBe('function');
    expect(typeof Hooks.useBlueskySuggestions).toBe('function');
    expect(typeof Hooks.useFeatureAllowlist).toBe('function');
    expect(typeof Hooks.useAddFeatureAllowlist).toBe('function');
    expect(typeof Hooks.useRemoveFeatureAllowlist).toBe('function');
    expect(typeof Hooks.useActivityFeed).toBe('function');
    expect(typeof Hooks.useActivityPreferences).toBe('function');
    expect(typeof Hooks.useUpdateActivityPreferences).toBe('function');
    expect(typeof Hooks.useSiteActivityPreset).toBe('function');
    expect(typeof Hooks.useStats).toBe('function');
    expect(typeof Hooks.useMyTools).toBe('function');
    expect(typeof Hooks.useToolSearch).toBe('function');
    expect(typeof Hooks.useCreateTool).toBe('function');
    expect(typeof Hooks.useDeclineTools).toBe('function');
  });

  it('re-exports the confirmation hooks', () => {
    expect(typeof Hooks.usePendingConfirmations).toBe('function');
    expect(typeof Hooks.useCreateConfirmation).toBe('function');
    expect(typeof Hooks.useDismissConfirmation).toBe('function');
    expect(typeof Hooks.useRevokeConfirmation).toBe('function');
  });

  it('re-exports the rpg claimable hook', () => {
    expect(typeof Hooks.useRpgClaimable).toBe('function');
  });

  it('re-exports the rpg status hook', () => {
    expect(typeof Hooks.useRpgStatus).toBe('function');
  });

  it('re-exports the query-key factory', () => {
    expect(typeof Hooks.sifaQueryKeys.follow.all).toBe('function');
    expect(Hooks.sifaQueryKeys.follow.feed({})).toEqual(['sifa', 'follow', 'feed', {}]);
    expect(Hooks.sifaQueryKeys.confirmation.pending()).toEqual(['sifa', 'confirmation', 'pending']);
  });
});

describe('investment mutation hooks', () => {
  it('re-exports the create, update and delete hooks', () => {
    expect(typeof Hooks.useCreateInvestment).toBe('function');
    expect(typeof Hooks.useUpdateInvestment).toBe('function');
    expect(typeof Hooks.useDeleteInvestment).toBe('function');
  });
});
