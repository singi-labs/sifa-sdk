/**
 * Fetcher-only barrel for `@singi-labs/sifa-sdk/query/fetchers`.
 *
 * Pure, no React imports. Safe to import from Next.js React Server
 * Components, edge runtimes, and any other context where React hooks
 * are unavailable. Client components should import from
 * `@singi-labs/sifa-sdk/query` to get hooks + Provider too.
 *
 * Keep in sync with `../index.ts`: every fetcher exported there should
 * also be exported here. Hooks and the Provider live only in the
 * `/query` barrel.
 */

export {
  ApiError,
  apiFetch,
  apiFetchOrNull,
  apiWrite,
  apiWriteCreate,
  type ApiFetchOptions,
  type CreateResult,
  type SifaApiConfig,
  type WriteResult,
} from '../client.js';

export { fetchAtFundLink, fetchProfile } from './profile.js';
export {
  fetchGermMessageLink,
  germRedirectPath,
  type FetchGermMessageLinkOptions,
  type GermMessageLink,
} from './germ.js';
export { fetchGetProfileView } from './get-profile-view.js';
export {
  deleteAvatarOverride,
  deleteNamePronunciationAudio,
  refreshPds,
  updateProfileOverride,
  updateProfileSelf,
  uploadAvatar,
  uploadNamePronunciationAudio,
  type ProfileIndustryInput,
  type ProfileSelfLocation,
  type RefreshPdsResult,
  type UpdateProfileOverrideInput,
  type UpdateProfileSelfInput,
  type UploadAvatarResult,
  type UploadPronunciationAudioResult,
} from './profile-mutations.js';
export {
  createPosition,
  deletePosition,
  linkSkillToPosition,
  setPositionPrimary,
  unlinkSkillFromPosition,
  unsetPositionPrimary,
  updatePosition,
} from './positions.js';
export { createEducation, deleteEducation, updateEducation } from './education.js';
export { setSectionPrimary, unsetSectionPrimary, type PrimarySection } from './section-primary.js';
export { createSkill, deleteSkill, updateSkill } from './skills.js';
export {
  createTool,
  declineTools,
  dismissToolSuggestion,
  fetchMyTools,
  fetchToolSuggestions,
  linkTool,
  resolveToolUrl,
  searchTools,
  unlinkTool,
  type CreateToolFailure,
  type CreateToolInput,
  type CreateToolResult,
  type DismissToolSuggestionInput,
} from './tools.js';
export { createRecord, deleteRecord, updateRecord } from './records.js';
export {
  createProfileLocation,
  deleteProfileLocation,
  updateProfileLocation,
  type ProfileLocationAddress,
  type ProfileLocationInput,
} from './profile-locations.js';
export {
  createExternalAccount,
  deleteExternalAccount,
  fetchExternalAccounts,
  setExternalAccountPrimary,
  unsetExternalAccountPrimary,
  updateExternalAccount,
  verifyExternalAccount,
  type CreateExternalAccountResult,
  type ExternalAccountInput,
  type VerifyExternalAccountResult,
} from './external-accounts.js';
export {
  createEndorsement,
  confirmEndorsement,
  type EndorsementInput,
  type ConfirmEndorsementInput,
} from './endorsements.js';
export {
  fetchReceivedEndorsements,
  type ReceivedEndorsement,
  type ReceivedEndorsementsPage,
} from './received-endorsements.js';
export {
  fetchReciprocityCandidate,
  type ReciprocityCandidate,
  type ReciprocitySkill,
} from './reciprocity.js';
export {
  fetchPendingEndorsements,
  dismissEndorsement,
  type PendingEndorsement,
  type PendingEndorsementsPage,
  type DismissEndorsementInput,
  type FetchPendingEndorsementsOptions,
} from './endorsement-inbox.js';
export {
  fetchPendingConfirmations,
  fetchGivenConfirmations,
  fetchViewerPositionConfirmations,
  createConfirmation,
  dismissConfirmation,
  revokeConfirmation,
  type PendingConfirmation,
  type PendingConfirmationsPage,
  type GivenConfirmation,
  type ConfirmationInput,
  type ConfirmationSubjectInput,
  type FetchConfirmationsOptions,
} from './confirmations.js';
export { fetchInboxCounts, type InboxCounts, type FetchInboxCountsOptions } from './inbox.js';
export {
  fetchUnlinkedPositions,
  dismissUnlinkedPosition,
  type UnlinkedPosition,
  type UnlinkedPositionsResult,
  type FetchUnlinkedPositionsOptions,
  type DismissUnlinkedPositionInput,
} from './unlinked-positions.js';
export {
  fetchUnlinkedRecords,
  dismissUnlinkedRecord,
  type UnlinkedRecord,
  type UnlinkedRecordCollection,
  type UnlinkedRecordsResult,
  type FetchUnlinkedRecordsOptions,
  type DismissUnlinkedRecordInput,
} from './unlinked-records.js';
export {
  fetchProfileCompleteness,
  dismissCompletenessSignal,
  clearCompletenessDismissals,
  PROFILE_COMPLETENESS_SIGNALS,
  type ProfileCompleteness,
  type ProfileCompletenessSignal,
  type FetchProfileCompletenessOptions,
  type DismissCompletenessSignalInput,
} from './profile-completeness.js';
export { hideKeytraceClaim, unhideKeytraceClaim } from './keytrace-claims.js';
export { revealMarqueDomain, unrevealMarqueDomain } from './marque-domains.js';
export {
  bulkHideStandardPublications,
  bulkUnhideStandardPublications,
  hideOrcidPublication,
  hideSifaPublication,
  hideStandardPublication,
  refreshOrcidPublications,
  unhideOrcidPublication,
  unhideSifaPublication,
  unhideStandardPublication,
  type RefreshOrcidPublicationsResult,
} from './publications.js';
export {
  bulkHideProfileItems,
  bulkUnhideProfileItems,
  hideProfileItem,
  unhideProfileItem,
  HIDDEN_ITEM_SOURCES,
  HIDDEN_ITEM_TYPES,
  type BulkHideProfileItemInput,
  type HiddenItemSource,
  type HiddenItemType,
  type HideProfileItemInput,
} from './profile-items-hide.js';
export {
  fetchHiddenActivityItems,
  hideActivityItem,
  unhideActivityItem,
  type FetchHiddenActivityItemsOptions,
  type HiddenActivityItem,
  type HideActivityItemInput,
  type UnhideActivityItemInput,
} from './activity-items-hide.js';
export {
  fetchActivityPreferences,
  fetchSiteActivityPreset,
  updateActivityPreferences,
  type ActivityPreferences,
  type FetchActivityPreferencesOptions,
  type SiteActivityPresetResponse,
  type UpdateActivityPreferencesInput,
} from './activity-preferences.js';
export { fetchStats, type StatsResponse } from './stats.js';
export {
  fetchAppsRegistry,
  fetchHiddenApps,
  type AppRegistryEntry,
  type FetchHiddenAppsOptions,
  type HiddenApp,
} from './apps.js';
export {
  fetchAccounts,
  switchAccount,
  type AccountSummary,
  type FetchAccountsOptions,
} from './accounts.js';
export {
  fetchSearchCompanies,
  fetchSearchCompanyFilters,
  fetchSearchFilters,
  fetchSearchProfiles,
  fetchSkillSuggestions,
  searchSkills,
  type CompanyFilterOptions,
  type CompanySearchFilters,
  type CompanySearchResponse,
  type CompanySearchResult,
  type FilterOptions,
  type ProfileSearchResult,
  type ProfileSearchSuggestion,
  type SearchFilters,
  type SearchMatchReason,
  type SearchResponse,
  type SkillSearchResult,
} from './search.js';
export {
  fetchSpeakers,
  fetchTalks,
  type SpeakerCard,
  type SpeakerGroup,
  type SpeakerDirectoryFilters,
  type SpeakersResponse,
  type TalkEvent,
  type TalkRow,
  type TalkSpeaker,
  type TalksResponse,
} from './speakers.js';
export {
  fetchFeaturedProfile,
  fetchLatestFeaturedProfile,
  fetchSimilarProfiles,
  fetchSuggestionCount,
  fetchSuggestions,
  type FeaturedProfile,
  type FetchSuggestionsOptions,
  type SimilarProfile,
  type SuggestionProfile,
  type SuggestionsResponse,
} from './discovery.js';
export {
  fetchFollowing,
  fetchFollowSourceCounts,
  followUser,
  getFollowers,
  getFollowing,
  fetchFollowingFeed,
  fetchFollowingFeedVersion,
  isNewerFollowingFeed,
  type FollowingFeedVersion,
  type FollowingFeedBuild,
  unfollowUser,
  type FetchFollowListOptions,
  type FetchFollowingFeedOptions,
  type FollowingFeedApp,
  type FollowingFeedEmptyReason,
  type FollowingFeedResponse,
  type FollowListPage,
  type FollowProfile,
  type FollowUserResult,
  type FollowingResponse,
  type FollowSourceCountsResponse,
} from './follow.js';
export {
  getBlueskySuggestions,
  getMutuals,
  type FetchFollowProfilePageOptions,
  type FollowProfilePageResponse,
} from './follow-extras.js';
export {
  addFeatureAllowlist,
  listFeatureAllowlist,
  removeFeatureAllowlist,
  type FeatureAllowlistResponse,
  type ListFeatureAllowlistOptions,
} from './admin-feature-allowlists.js';
export {
  getAdminReviewQueues,
  type AdminReviewQueues,
  type GetAdminReviewQueuesOptions,
} from './admin-review-queues.js';
export {
  fetchActivityFeed,
  fetchActivityTeaser,
  fetchHeatmapData,
  type ActivityFeedResponse,
  type ActivityItem,
  type ActivityItemLinkHealth,
  type ActivityTeaserResponse,
  type FetchActivityFeedOptions,
  type FetchActivityTeaserOptions,
  type HeatmapDay,
  type HeatmapResponse,
} from './activity.js';
export {
  fetchMyGithubPullRequests,
  type GithubPullRequest,
  type MyGithubPullRequestsResponse,
  type FetchMyGithubPullRequestsOptions,
} from './github-prs.js';
export {
  fetchRpgStatus,
  fetchRpgClaimable,
  RpgItemStatusSchema,
  RpgStatusResponseSchema,
  RpgClaimableResponseSchema,
  type RpgItemStatus,
  type RpgStatusResponse,
  type FetchRpgStatusOptions,
  type RpgClaimableResponse,
  type FetchRpgClaimableOptions,
} from './rpg.js';
export { fetchEndorsementCount } from './endorsement.js';
export { fetchNetworkStreamCount, type FetchNetworkStreamCountOptions } from './stream.js';
export {
  checkAppAccount,
  createReaction,
  deleteReaction,
  fetchReactionStatus,
  type AccountCheckResult,
  type CheckAppAccountOptions,
  type FetchReactionStatusOptions,
  type ReactionError,
  type ReactionResult,
  type ReactionStatus,
} from './reactions.js';
export {
  QUOTED_POSTS_BATCH_MAX,
  resolveQuotedPosts,
  type QuotedPostAuthor,
  type QuotedPostImage,
  type QuotedPostResult,
  type QuotedPostView,
  type ResolveQuotedPostsOptions,
} from './quoted-posts.js';
export {
  castRoadmapItemVote,
  fetchRoadmap,
  retractRoadmapItemVote,
  type CastRoadmapVoteResult,
  type FetchRoadmapOptions,
  type RoadmapBoardItem,
  type RoadmapBoardSize,
  type RoadmapBoardStatus,
  type RoadmapItemRef,
  type RoadmapVoteError,
  type RoadmapVoteResult,
  type RoadmapVoter,
} from './roadmap.js';
export {
  deleteAccount,
  fetchWipePreview,
  resetProfile,
  type DeleteAccountResult,
  type ResetProfileResult,
  type PdsWipeOutcome,
  type WipePreview,
} from './destructive.js';
export {
  deleteRepoRecords,
  fetchRepoInventory,
  repoExportUrl,
  type RepoDeleteInput,
} from './repo-inventory.js';
export {
  checkNetworkMapJobStatus,
  deleteNetworkMapGroupName,
  fetchNetworkMap,
  fetchNetworkMapGraphs,
  fetchNetworkMapGroupNames,
  initiateNetworkMapGeneration,
  isNetworkMapResponse,
  NETWORK_MAP_GRAPHS,
  saveNetworkMapGroupName,
  fetchNetworkMapPerson,
  fetchNetworkMapShareStatus,
  fetchPublicNetworkMapShare,
  networkMapShareImageUrl,
  shareNetworkMap,
  unshareNetworkMap,
  type InitiateNetworkMapOptions,
  type NetworkMapEdge,
  type NetworkMapGenerationJob,
  type NetworkMapGraph,
  type NetworkMapGraphsResponse,
  type NetworkMapGroup,
  type NetworkMapGroupNames,
  type NetworkMapGraphOptions,
  type NetworkMapNode,
  type NetworkMapPersonCard,
  type NetworkMapPendingJob,
  type NetworkMapResponse,
  type NetworkMapShare,
  type NetworkMapShareOptions,
  type NetworkMapShareStatus,
  type PublicNetworkMapShare,
} from './network-map.js';

export { fetchEntitySearch, selectEntity, importSearchEntities } from './entities.js';

export {
  submitOrgClaim,
  updateOrgProfile,
  requestOrgDomainChallenge,
  verifyOrgDomain,
  addOrgNotificationEmail,
  removeOrgNotificationEmail,
  type OrgClaimBinding,
  type OrgProfileEcho,
  type OrgClaimResult,
  type OrgProfileUpdateResult,
  type OrgDomainChallengeResult,
  type OrgDomainVerifyResult,
  type OrgNotificationEmailAddResult,
  type OrgNotificationEmailRemoveResult,
} from './org.js';

export { fetchProfileSummary } from './profile-summary.js';

export {
  fetchUserSettings,
  updateUserSettings,
  UserSettingsSchema,
  type FetchUserSettingsOptions,
  type UserSettings,
  type UserSettingsPatch,
} from './user-settings.js';

export { sifaQueryKeys, type SifaQueryKey } from '../keys.js';
export { createInvestment, updateInvestment, deleteInvestment } from './investments.js';
