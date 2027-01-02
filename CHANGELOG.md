# @singi-labs/sifa-sdk

## 0.27.1

### Patch Changes

- d1047f5: New optional `followedOnSifa` field on FollowProfile and FollowProfileSchema tells you whether the viewer also follows an account on Sifa.

## 0.27.0

### Minor Changes

- c4f9669: `fetchFollowing` now throws an `ApiError` with the response status on non-ok responses and rethrows network errors, instead of resolving with `{ follows: [] }`, so a failed request is no longer indistinguishable from an empty follow list. Wrap calls in try/catch or use your query error state; the `useFollowing` hook now reports errors through React Query's error state.

## 0.26.24

### Patch Changes

- 247e584: Fix `<sifa-badge>` failing to load with the default configuration. The default AppView base is now `https://sifa.id`, which serves the Sifa API; the previous default `https://api.sifa.id` has no DNS record. An `api` attribute with a trailing slash now works correctly.

## 0.26.23

### Patch Changes

- a327b6b: Add fetchFollowSourceCounts for per-source follow counts, returning empty sources on error.

## 0.26.22

### Patch Changes

- 9c7a587: Add standard-site and youandme follow sources, adding the Publications and Met in person registry entries.

## 0.26.21

### Patch Changes

- aa544ab: New network map share fetchers: `shareNetworkMap` uploads a PNG for a graph, with `unshareNetworkMap`, `fetchNetworkMapShareStatus`, `fetchPublicNetworkMapShare` for public share pages, and `networkMapShareImageUrl`. `fetchNetworkMapPerson` returns a person card with follower counts per network and whether they have a Sifa profile. `apiFetch` options gain `rawBody` for non-JSON uploads.

## 0.26.20

### Patch Changes

- ec1df59: Add a follow-sources taxonomy module that centralises the follow graphs Sifa reads, with derived network map graphs.

## 0.26.19

### Patch Changes

- 2ebb8e4: Accept `media` on the project and presentation write schemas and `links` on the project write schema. Items and links reuse the read schemas and carry no count cap, so a save keeps everything another app wrote; an unknown media `$type` must be an NSID reference. `null` clears either field. Add `parseBlobProxyUrl` and `mediaItemFromView`, which turn a served media item back into its record item for editors.

## 0.26.18

### Patch Changes

- 84a0186: Add Atmosynth to the app category map, activity tiers and URL patterns.

## 0.26.17

### Patch Changes

- 98c4919: Network map fetchers accept an optional `graph` option (`sifa`, `bluesky` or `tangled`) for generating, loading and naming groups. `NetworkMapResponse` and `NetworkMapGenerationJob` gain an optional `graph` field, and the new `fetchNetworkMapGraphs` returns per-graph follow counts and whether a cached map exists.

## 0.26.16

### Patch Changes

- 375673a: `LEXICON_ARRAY_CAPS.authors` is 6,000, down from 10,000, matching sifa-lexicons 0.16.0. The largest known author list is 5,154 (ATLAS and CMS, 2015), and 6,000 authors fit the one-block record limit of about 1 MiB at realistic name lengths; 10,000 could not be promised to. This tightens what the publication read and write schemas accept; no stored record has more than 48 authors.

## 0.26.15

### Patch Changes

- b9b146a: `ProfileProject` and `ProjectView` gain `labels`, the record's self-label values (declared in getProfileView 0.15.21; sifa-api serves them from its project-labels release). `shouldGateAdultMedia` and `hasAdultContent` accept bare label values as well as Bluesky label objects, so a project gallery follows the same viewer content preferences as Bluesky cards; `isAdultContentLabel` is the shared type guard. Project JSON-LD leaves media out for adult-labelled records (singi-labs/sifa-workspace#832).

## 0.26.14

### Patch Changes

- 516ad0d: Every write schema array now caps at the lexicon cap (`LEXICON_ARRAY_CAPS`): skills, tools, links, members, collaborators, events, intendedAudiences, coSpeakers, relatedIdentifiers and `self.langs`/`industries` at 500, publication authors at 10,000, `preferredWorkplace` at its 6 known values. Sifa's editors limit adding items; that limit never applied to what a record another app wrote already holds, and a Sifa save no longer fails on count. `openTo`, `skill.contexts` and the claim request's `entityRefs` keep their own caps.

## 0.26.13

### Patch Changes

- e78a0d2: View types for media on project and talk records (singi-labs/sifa-workspace#832, getProfileView 0.15.19): `MediaImageView`, `MediaVideoView`, `MediaDocumentView` and the `MediaView` union with `isMediaImageView` / `isMediaVideoView` / `isMediaDocumentView` and `featuredMediaImageView`. `ProfileProject` and `ProjectView` gain `media` and `links` (as `InvolvementLinkView`); `ProfilePresentation`, `ProfilePresentationDelivery`, `PresentationView` and `PresentationDeliveryView` gain `media`. JSON-LD: project, talk and delivery media become `schema:associatedMedia` nodes (ImageObject, VideoObject, DigitalDocument); an uploaded recording or slide deck fills `recordedIn` / `workFeatured` when no link does, and the featured media image stands in for a missing cover image.

## 0.26.12

### Patch Changes

- f3885bb: `OrgClaimRequestSchema` caps `entityRefs` at 20 again (`ORG_CLAIM_ENTITY_REFS_MAX`), matching the sifa-api claim route: each ref costs a database resolution, and the claim body is the wizard's own output. This tightens what the schema accepts compared to the previous release; sifa-api already rejected more than 20. The other claim arrays keep the lexicon cap.

## 0.26.11

### Patch Changes

- dbcf146: `BlobProxyVariant` gains `large`, `video` and `document` for media on project and talk records (singi-labs/sifa-workspace#832). New exports `BLOB_PROXY_VARIANTS` (the variant list) and `BLOB_PROXY_VARIANT_KINDS` (image, video or document per variant, exhaustive over the type) so sifa-api can key its route tables on them. How each variant is produced is the sifa-api route's contract; `blobProxyUrl`, `thumb` and `avatar` are unchanged.

## 0.26.10

### Patch Changes

- 21a7cc1: The network map types now support an optional `avatar` blob CID on `NetworkMapNode` and `viewer` for the image proxy, plus an optional top-level `centreRadius` that keeps the area around the centre free for a viewer marker. People in `stats.loose` are no longer included in `nodes`.

## 0.26.9

### Patch Changes

- 72ce230: Org profile write and request schemas (`OrgProfileWriteSchema`, `OrgProfileUpdateRequestSchema`, `OrgClaimRequestSchema`) cap `addresses`, `links`, `aliases`, `entityRefs` and `industries` at `LEXICON_ARRAY_CAPS.default` (500) instead of Sifa's editor limits of 10 and 20. An editor limit bounds adding items, not what an existing record holds; the SDK no longer refuses a record another app wrote within the lexicon cap. The matching sifa-api route caps and the sifa-web save path follow in their own changes. String limits are unchanged.

## 0.26.8

### Patch Changes

- ed5b0bc: Stream view-model: `context` (the container a record was filed in, resolved by sifa-api as `ActivityItem.contextTitle` / `contextUrl`) and a `postedFeedback` verb for `app.userinput.discussion`, so a feedback line can name the app it is about.

## 0.26.7

### Patch Changes

- 1c5cadd: `NetworkMapGroup` now includes an optional `keywords` array: words typical of a group compared with your other groups, drawn from public bios and Sifa profile data. Broad groups get up to 5 keywords and subgroups up to 3; the field is absent on older maps.

## 0.26.6

### Patch Changes

- 6bea8f9: Media on project and talk records (sifa-lexicons 0.15.16, singi-labs/sifa-workspace#832). New `media` read field on `ProfileProjectRecordSchema`, `ProfilePresentationRecordSchema` and `ProfilePresentationDeliveryRecordSchema`: an open union of `MediaImageSchema`, `MediaVideoSchema` and `MediaDocumentSchema` (blob, required `alt`, optional `caption`; image also `aspectRatio`), items with an unknown `$type` pass through. Type guards `isMediaImage` / `isMediaVideo` / `isMediaDocument`, `featuredMediaImage`, `MEDIA_ITEM_TYPES`. New `links` read field on projects (`ArtifactLinkSchema`); artifact-link kinds gain `image` and `document`. Term mappings synced (`media` -> `schema:associatedMedia`). Write schemas unchanged: Sifa does not write media yet, and sifa-api (PR 1927) carries `media` and `links` over on every form-driven update so a read-modify-write through Sifa keeps what another app wrote. `ArtifactLinkSchema` moved to its own module (still re-exported from `profile-involvement`).

## 0.26.5

### Patch Changes

- 20dc8c7: Added `fetchNetworkMapGroupNames`, `saveNetworkMapGroupName`, and `deleteNetworkMapGroupName` to `@singi-labs/sifa-sdk` for custom network map group names, with the `NetworkMapGroupNames` type. Save and delete take the map's `generatedAt`, so a name never lands on a group of a newer map.

## 0.26.4

### Patch Changes

- 4944f21: `MyTool` carries `iconPath` and `productUrl` (null when absent).

## 0.26.3

### Patch Changes

- d12adf6: Add the Tools & gear section id, tool types and schemas, fetchers and hooks (my tools, search, create, link, suggestions, decline); hiding accepts item type `tool`.

## 0.26.2

### Patch Changes

- 8c2a418: Read schemas (`schemas/*`, not `schemas/write/*`) no longer carry Sifa's editor limits. They accept arrays up to the caps targeted in singi-labs/sifa-workspace#833 (the lexicon change follows): `publication.authors` up to 10,000; links, members, collaborators, skills, tools, aliases, addresses, entityRefs, industries, intendedAudiences, coSpeakers, relatedIdentifiers, evidence and `self.langs` up to 500; `self.preferredWorkplace` up to its 6 known values. The caps live in the new `LEXICON_ARRAY_CAPS` export. Fixes two drifted caps (`preferredWorkplace` 3, org `addresses`/`links` 10) and adds the missing `self.industries` and `project.events` read fields, which were stripped on parse. Write schemas are unchanged.

## 0.26.1

### Patch Changes

- a29838b: Add uses.at to the app category map, activity tiers, URL patterns and the stream view-model (item name only).

## 0.26.0

### Minor Changes

- 10c855a: The network map response is now format version 2: positions are computed server-side (x, y), with broad groups and subgroups, backbone edges as node index pairs with a mutual flag, a groups list with centroids, viewer info, and new stats. Breaking change: `NetworkMapGraphData` is removed, `NetworkMapNode`, `NetworkMapEdge`, and `NetworkMapResponse` are reshaped, `NetworkMapGroup` is new, and `isNetworkMapResponse` now checks for version 2.

## 0.25.6

### Patch Changes

- 89a2946: Position updates no longer send `tools`; sifa-api keeps them on update. Removes `ProfilePosition.tools` and the `ToolRef` type added in 0.25.5.

## 0.25.5

### Patch Changes

- 41b00bd: Add optional `tools` (up to 50 tool refs) to `ProfilePositionRecordSchema`, `PositionWriteSchema` and the `ProfilePosition` type, and keep them when a skill is linked to or unlinked from a position

## 0.25.4

### Patch Changes

- 82662c6: Add `PositionConfirmer` with optional `confirmedAt`, used by `PositionConfirmations.confirmers`

## 0.25.3

### Patch Changes

- 79f47f5: `fetchSearchCompanies` lists the organizations of the given countries when `q` is blank, instead of returning an empty result without a request. New `offset` filter and `total` response field for paging that listing.

## 0.25.2

### Patch Changes

- 39e25b0: Person JSON-LD keeps a display name that extends the structured name (for example "Guido X Jansen" with given name "Guido" and family name "Jansen") instead of dropping the middle part. The profile meta description skips a location that formats to an empty string, so it no longer ends in a dangling separator.

## 0.25.1

### Patch Changes

- c2e8c0d: JSON Resume: a legacy volunteering record is listed once in `volunteer`, not again from its `involvement` copy. Each `work` entry carries the position's location as `location`, a standard JSON Resume key.

  `formatLocation` no longer prints a trailing comma for a postal code without a country.

## 0.25.0

### Minor Changes

- b10b0d6: Behaviour change in `formatNameWithHonorifics`: the suffix is joined with a space (`Jane Doe PhD`, `John Smith OBE`) instead of always with a comma; a suffix that starts with a comma (`, PhD`) keeps it. Honorifics the name already starts or ends with are not repeated, comparing loosely (`Dr` / `Dr.`, `PhD` / `Ph.D.`). The name is trimmed and an empty name stays empty. JSON Resume no longer puts honorifics around a bare handle. Callers that expect `Dr. Jane Doe, PhD` need updating.

## 0.24.3

### Patch Changes

- 1ce96e9: Add optional `showHonorifics` (absent = true) to the profile self record and write schemas, the `Profile` and profile view types, and `UpdateProfileSelfInput`. Matches sifa-lexicons 0.15.11.

## 0.24.2

### Patch Changes

- 4582f75: Add `honorificPrefix` and `honorificSuffix` to `UpdateProfileSelfInput`, so `updateProfileSelf` and `useUpdateProfileSelf` accept the name honorifics added in 0.24.1.

## 0.24.1

### Patch Changes

- 862bc46: Add optional `honorificPrefix` and `honorificSuffix` (64 graphemes) to the profile self record and write schemas, `PROFILE_TEXT_LIMITS` and the `Profile` type, plus `formatNameWithHonorifics`. JSON-LD emits `honorificPrefix`/`honorificSuffix`, JSON Resume puts them around the name. Adds `Decoration` (`id.sifa.defs#honorDecoration`) to `HONOR_KIND_OPTIONS`, and `getHonorKindLabel` ignores inherited object keys. Matches sifa-lexicons 0.15.10.

## 0.24.0

### Minor Changes

- 4520630: - `isCompanyPageIndexable` now returns `true` only when the page is claimed or `memberCount` is at least `COMPANY_PAGE_ROSTER_MIN_MEMBERS` (5), and `canonicalName` is non-empty.
  - Removed the firmographic richness path: `companyPageRichness`, `COMPANY_PAGE_MIN_FIRMOGRAPHIC_FIELDS`, `COMPANY_PAGE_MIN_DESCRIPTION_LENGTH`, and `CompanyHqFacts`.
  - Renamed `CompanyFirmographics` to `CompanyPageIndexFacts` with fields `canonicalName`, `memberCount`, and `claimed`.
  - Breaking change for callers of the removed exports.

## 0.23.12

### Patch Changes

- ccb48f9: Add `fetchUnlinkedRecords` and `dismissUnlinkedRecord` for unlinked organizations on education, certification, volunteering, course, award and involvement records.

## 0.23.11

### Patch Changes

- 221a299: Add an optional `scope: 'discovery'` option to `fetchTypeaheadActors`, sent as the `scope` query param so discovery surfaces can leave out internal test accounts. Export the `TypeaheadActorScope` type.

## 0.23.10

### Patch Changes

- 7838e91: Add optional `kind` (open-set `id.sifa.defs#honor*` token) and `links` (array of artifact links, max 50) to `ProfileHonorRecordSchema`, `HonorWriteSchema` and the `ProfileHonor` type, plus a `ProfileHonorLink` type and an honor-kind taxonomy (`HONOR_KIND_OPTIONS`, `HONOR_KIND_LABELS`, `getHonorKindLabel`). Matches sifa-lexicons 0.15.8.

## 0.23.9

### Patch Changes

- 6885ddf: Add `tools` (array of `toolRefSchema`, max 50) to `ProjectWriteSchema`, `EducationWriteSchema`, `InvolvementWriteSchema`, and `SkillWriteSchema`, plus `skills` (max 50) to project and education write schemas and `contexts` (max 2) to `SkillWriteSchema`. Mirror all three on the corresponding record schemas and export `toolRefSchema` from root and write. Matches sifa-lexicons 0.15.7.

## 0.23.8

### Patch Changes

- dafa331: Add `hasPositionEnded` (a role ending this month or later is still current) and `formatCompactDateRange` (`Jun - Dec 2024`).

## 0.23.7

### Patch Changes

- cef85fa: Added optional `orgRequest` field to `ProfilePosition`, typed as `PositionOrgRequest`, exposing the profile owner's pending or declined position confirmation request, with `decidedAt` and `canRequestAgainAt` dates.

## 0.23.6

### Patch Changes

- 79c73e6: Map the `org.tangled.*` namespace to Tangled: `org.tangled.repo.declaration` is a creation-tier "shipped" repo that links to its repo DID on tangled.sh.

## 0.23.5

### Patch Changes

- 3c77d5d: Add optional `showActivity` to `ProfileSelfRecordSchema` and the `Profile` type. Mirrors `id.sifa.profile.self.showActivity` (sifa-lexicons 0.15.5). Absence is treated as true.

## 0.23.4

### Patch Changes

- b953761: `fetchSearchCompanies` accepts several countries (`country: string | string[]`, sent as repeated params). Add `fetchSearchCompanyFilters`, which reads the organization country counts from `/api/search/companies/filters`.

## 0.23.3

### Patch Changes

- f3a6c7f: Add `fetchLatestFeaturedProfile`, which reads `/api/featured-profile/latest` (most recent featured profile, also on weekends).
- 62629a2: People search: `SearchFilters` gains `role` (any position title, current roles first) and `hideFollowing` (leave out people the signed-in viewer follows on Sifa). Results carry optional `matchReasons` (`SearchMatchReason`): the matched skill, role, country, text field or Sifa connection path.

## 0.23.2

### Patch Changes

- 906582f: Allow headlines up to 220 characters (2200 bytes), matching the `id.sifa.profile.self` lexicon in `@singi-labs/sifa-lexicons` 0.15.4. `PROFILE_TEXT_LIMITS.headline` and every schema built from it follow.

## 0.23.1

### Patch Changes

- 15cbb6d: Failed writes now carry field-level validation `issues` from a sifa-api 400 `ValidationError` body (`WriteFailure.issues`, typed `WriteIssue[]` with `path`, `message` and optional `code`; malformed entries are dropped; `WriteFailure` and `WriteIssue` are exported from `/query`). Export `PROFILE_TEXT_LIMITS` (grapheme and UTF-8 byte limits for the `id.sifa.profile.self` text fields, the single source for the field schemas), the field schemas `profileDisplayNameSchema`, `profileNameSchema`, `profilePronounsSchema`, `profileHeadlineSchema` and `profileAboutSchema`, and `lexiconString` from `/schemas` and the root entry.

## 0.23.0

### Minor Changes

- 005931c: Narrow validation of `id.sifa.profile.self` text fields to the lexicon limits. Over-limit values are now rejected, in both graphemes and UTF-8 bytes: `headline` (120 graphemes, 1,200 bytes; was 300 UTF-16 units in the write schema), `about` (5,000 / 50,000), `givenName`, `familyName`, `namePronunciation` and `displayName` (64 / 640), `pronouns` (20 / 200). `ProfileSelfWriteSchema` and `ProfileSelfRecordSchema` share these field schemas, and `ProfileSelfRecordSchema` gains optional `displayName` and `pronouns`. Add `ProfileOverrideWriteSchema` and `ProfileOverrideWriteInput` (`displayName`, `pronouns`, `headline`, `about`, all nullish; `UpdateProfileOverrideInput` is now an alias of it) and the `maxBytes` helper next to `maxGraphemes`.

## 0.22.0

### Minor Changes

- e1e0e93: Validate date fields on the profile write schemas. Position, education, project, honor, publication, certification, volunteering, involvement, investment and course dates now accept only `YYYY`, `YYYY-MM` or a real `YYYY-MM-DD` day, through the shared `partialDateFieldSchema`. `null` clears a date and an empty string is still accepted. An RFC 3339 datetime is shortened to its `YYYY-MM-DD` day. Any other value, which these schemas used to accept, is now rejected.

## 0.21.0

### Minor Changes

- 35e8d2f: Remove the key-based roadmap API that the board-backed roadmap replaced: `ROADMAP_ITEM_META` and `RoadmapItemMeta`, `fetchRoadmapVotes`, `fetchMyRoadmapVotes`, `castRoadmapVote`, `retractRoadmapVote`, `RoadmapVotesResponse`, `FetchMyRoadmapVotesOptions`, the `useRoadmapVotes` / `useMyRoadmapVotes` / `useCastRoadmapVote` / `useRetractRoadmapVote` hooks and the `sifaQueryKeys.roadmap` keys. These used sifa-api's key-based `/api/roadmap/votes` routes, which are being retired. The item vote hooks no longer invalidate a query cache, since roadmap data is not cached there. Use `fetchRoadmap`, `castRoadmapItemVote` and `retractRoadmapItemVote` with their hooks. `ROADMAP_ISSUES_REPO` and `roadmapIssueUrl` stay.

## 0.20.2

### Patch Changes

- e77ba2a: Add `fetchRoadmap`, `castRoadmapItemVote`, `retractRoadmapItemVote`, the `useCastRoadmapItemVote` / `useRetractRoadmapItemVote` hooks and `splitRoadmapBody` for the roadmap read from Sifa's userinput.app board (`GET /api/roadmap`, votes per `{ did, rkey }`). The key-based roadmap vote functions are unchanged.

## 0.20.1

### Patch Changes

- 6bbff4c: Failed writes now carry the API's stable error `code` (for example `CustomDomainRequired`) on the result, when the server sends one.

## 0.20.0

### Minor Changes

- 8a788cc: The JSON Resume export groups skills by category (`{ name: "Technical", keywords: [...] }`), lists involvement with volunteering, talks as publications with `type: "Talks"`, and courses taken as certificates. Investments and courses someone taught stay out.

## 0.19.112

### Patch Changes

- 92f7a22: Funder CV selections accept publication ids that contain `/`, so a Standard.site publication (keyed by its AT URI) can be picked.

## 0.19.111

### Patch Changes

- eb766e3: Add OpenDeck, Chive Recipes, atBB, PassingReads and is/not to the app category map, activity tiers, URL patterns, and stream view-model. Adds a Flashcards app category.

## 0.19.110

### Patch Changes

- e2e4f53: `fetchGermMessageLink` never caches (the answer depends on the viewer's device and each call counts as a shown button) and forwards the visitor's User-Agent via the new `viewerUserAgent` option.

## 0.19.109

### Patch Changes

- 28ac3cd: Add Germ DM support: `GermDeclarationRecordSchema` for `com.germnetwork.declaration`, the `germButtonAudience` / `shouldShowGermButton` predicates, `buildGermMessageUrl` with a Germ host allowlist and platform hint, `germPlatformFromUserAgent`, and the `fetchGermMessageLink` fetcher plus `germRedirectPath` for the "Message on Germ" profile button.

## 0.19.108

### Patch Changes

- aabb660: Org profile schemas now share the `id.sifa.org.profile` lexicon limits: `name` (200 graphemes), `description` (5,000) and each alias (200; up to 2,000 UTF-16 units). `OrgProfileWriteSchema`, `OrgProfileUpdateRequestSchema` and `OrgClaimRequestSchema` all apply them. The new `orgFoundedSchema` export (a year, a month or a real date) is used by both request schemas, which also reject empty aliases.

## 0.19.107

### Patch Changes

- e242277: `StreamTheme` carries the publication's optional `accentForeground` (the text color on the accent), so themed stream cards can keep their publisher's colors with readable contrast.

## 0.19.106

### Patch Changes

- a885fdb: A standard.site document with a cover image now counts as rich content, so the two-tier timeline shows it as a card instead of a line.

  BookHive book logs link to the book's page (`bookhive.buzz/books/{hiveId}`) instead of the reader's profile, so they reach the timeline again.

## 0.19.105

### Patch Changes

- 3709092: Profile and app-homepage fallback links are marked (`CardHealth.isProfileFallback`, `StreamCardVM.sourceUrlIsProfile`), and `isTimelineWorthy` no longer counts them as a link to the item, except for memberships, where the app or community is what was joined. New `appLinksItems(appId)` reports whether an app can link a single item at all; Passports, Collective Social and Pixl are marked `itemLinks: false`.
- d21ad10: `profileToJsonResume` now carries a certification's expiry date as `endDate` on its JSON Resume certificate.

## 0.19.104

### Patch Changes

- 3f2ed6d: Export `isTimelineWorthy` from the package root.

## 0.19.103

### Patch Changes

- 65b4b92: Activity links and timeline filtering:

  - Tangled items link to the specific repo (by repo DID, or owner + slug) instead of the owner's profile, and no longer need the author handle. Pulls and issues link to their repo's pulls or issues list; stars link to the starred repo.
  - User Input discussions link to their page, and replies link to the discussion they belong to.
  - A pckt mini post that replies to another record now reads "Replied to {title}" instead of "Wrote {title}".
  - New `isTimelineWorthy(vm)`: true only when an item says concretely what someone did and links to it.

## 0.19.102

### Patch Changes

- 8f7f997: Add `orgTypeFromRorTypes`, `orgTypeFromWikidataClasses` and `WIKIDATA_ORG_TYPE_CLASSES` / `WIKIDATA_ORG_TYPE_CLASS_QIDS`: map registry data (ROR types, Wikidata P31 classes) to org-type tokens.

## 0.19.101

### Patch Changes

- 46abdd8: `isInferredOrgTypePlausible`: treat `government` and `research_institute` as cross-sector form types that need no matching industry or description.

## 0.19.100

### Patch Changes

- 8ceb6b6: Add `ProfilePosition.peerVerification` (`PositionPeerVerification`): verified colleagues vouched for the position.

## 0.19.99

### Patch Changes

- 1f4bade: Add the email verification of employment calls (`fetchEmailVerificationLinks`, `linkEmailToPosition`, `unlinkEmailFromPosition`, `requestEmailReverification`) and the optional `emailVerification` on `ProfilePosition`.

## 0.19.98

### Patch Changes

- 8856203: Add the personal email address query layer: `fetchProfileEmails`, `addProfileEmail`, `resendProfileEmailVerification`, `removeProfileEmail` and their hooks under `sifaQueryKeys.profileEmails`.

## 0.19.97

### Patch Changes

- fefe318: Add server-side completeness dismissals: `dismissCompletenessSignal` and `clearCompletenessDismissals` fetchers, `useDismissCompletenessSignal` and `useClearCompletenessDismissals` hooks, and an optional `dismissed` list on `ProfileCompleteness`.
- df986aa: Add `isInferredOrgTypePlausible` and `SECTOR_ORG_TYPE_INDUSTRY_HINTS` to `/jev`: sector-bound inferred org types (healthcare provider, educational, government, research institute, religious, political) now require an org description and a matching industry. Also adds `INFERRED_FACT_FIELDS` (the Jev-inferred company facts a visitor can report) and an `inferredFactReports` count on `AdminReviewQueues`.

## 0.19.96

### Patch Changes

- 52d2b8f: Export `OPTIONAL_COMPLETENESS_SIGNALS` and `isOptionalCompletenessSignal` so the AppView and clients share one list of completeness signals that are never asked for.

## 0.19.95

### Patch Changes

- 4c2bcff: Add the `@singi-labs/sifa-sdk/testing` entry for tests: `WIRE_PROFILES` (anonymized real profile responses from the Sifa API) and `SAMPLE_EXPORT_CONTACT` (every export contact and personal detail filled in).

## 0.19.94

### Patch Changes

- 406fc1d: `profileToJsonResume` emits every link field (website, linked accounts, certificates, publications, projects) as a valid URI. A bare domain such as `example.com` gets `https://`, whitespace inside a link is removed (a real ORCID link had a pasted space), and a value that is not a link is left out. JSON Resume declares these fields as URIs, and altacv refused the whole typeset CV when one was not.

## 0.19.93

### Patch Changes

- df5fe0c: `profileToJsonResume` fixes:

  - **Location:** when there is no usable structured `location` object, it uses the primary entry of `locations` (or the first entry), and otherwise splits a display-string `location` into city and region. The profile API sends `location` as a display string, so resumes built from it had no city, region or country code.
  - **Order:** list sections use the same sorts as the profile page and the other exports. Work, education, awards, certificates, publications and projects come newest first (current primary role on top), volunteering current first, and languages by proficiency. Before, they kept record order.

  `JsonResumeProfileInput.location` also accepts a string, and the input gains `locations`.

## 0.19.92

### Patch Changes

- eb2d5cd: `profileToJsonResume` no longer emits `driversLicense`, `rightToWork` or `nationality` in `basics`. JSON Resume has no field for them, and strict consumers such as altacv refuse a file with an unknown key. The ERC funder CV still carries them.

## 0.19.91

### Patch Changes

- 7aa554f: Add driver's license, right to work and nationality to the private export details. `ExportContact`, `ExportContactDraft`, `exportContactSchema`, `EXPORT_CONTACT_LIMITS`, `pickExportContact` and `normalizeExportContact` carry `driversLicense`, `rightToWork` and `nationality`. `profileToJsonResume` emits them as extra `basics` keys, and `profileToFunderCv` puts them on the ERC person.

## 0.19.90

### Patch Changes

- a07cca4: Add private contact details for exports. `@singi-labs/sifa-sdk/resume` exports `ExportContact`, `exportContactSchema`, `EXPORT_CONTACT_LIMITS`, `pickExportContact`, `normalizeExportContact` and `looksLikeEmail`. `profileToJsonResume` takes an optional `contact` and emits `basics.email`, `basics.phone` and `basics.location.address` from it. `profileToFunderCv` takes an optional `{ contact }` and puts it on the ERC person (new `ErcFunderCvPerson` type); NIH ignores it.

## 0.19.89

### Patch Changes

- 2b44216: Verification badges: adds `verificationLabel` (verifier name, else provider label) and `resolveVerificationBadges` (API badges, else a Bluesky badge from the legacy flag), moved from sifa-web, plus `verificationColors` in `/tokens` (light and dark checkmark color per provider).

## 0.19.88

### Patch Changes

- 4a31fae: Verification providers: mu verifiers now come from Eurosky's published "Trusted verifiers on mu" list (`verifierListUri`). `buildVerifierListMembers` turns listitem records into the member map (rejecting items not written by the list owner), and `resolveVerifierProvider` accepts that map. Without it, the previously confirmed verifiers (`fallbackVerifierDids`) still apply. `AccountVerification` carries an optional `issuerName`.

## 0.19.87

### Patch Changes

- 9ed6c43: Add `blobProxyUrl()` for the sifa-api blob proxy, and carry the blob byte `size` on stream blob media (including Grain's `galleryMeta.coverPhotoSize`).

## 0.19.86

### Patch Changes

- 276cccf: Add `validateTalksImport`: per-row checks for the Talks & sessions CSV import (missing title, invalid URL or date, session date more than 12 months ahead, session with no title or event, unknown role, mode or presentation_key), so a preview can list skipped rows and import the rest.

## 0.19.85

### Patch Changes

- 66b7bc6: `fetchSearchProfiles` accepts an `offset` filter so callers can page past the first result set. A bare `limit` or `offset` with no real filter no longer triggers a network call.

## 0.19.84

### Patch Changes

- 862adf0: `ProjectWriteSchema` accepts `events`: the calendar events a project organized or hosted, each an event ref with an optional per-occurrence role. An empty list clears them.

## 0.19.83

### Patch Changes

- 461b49c: Stream view-model: read species, count, notes, and the `media[].blob` photo from a birds.place sighting so it renders as a titled card instead of an empty line.

## 0.19.82

### Patch Changes

- c421e3d: Recognise skillz.supply skills, birds.place sightings, and Skymap maps. Adds the `supply.skillz.`, `place.birds.`, and `blue.skymap.` prefixes to `COLLECTION_TO_APP`, their URL patterns, category mappings, and activity tiers.

## 0.19.81

### Patch Changes

- 29e295e: Add `@singi-labs/sifa-sdk/jev/error`: identifier scrubbing, error-vs-issue pair state, the same-bug Noul question and threshold used by the GlitchTip relay to decide whether an error event matches an open GitHub issue.

## 0.19.80

### Patch Changes

- 741dd05: Add `@singi-labs/sifa-sdk/jev/issue`: Jev question builders, label taxonomies, thresholds and the `issueLabelsFromAnswers` predicate for GitHub issue triage (type, stream, actionable, security, regression) used by the background-agent workflows.

## 0.19.79

### Patch Changes

- 6dc415b: Use an rpg.actor character as the Sifa avatar. `ProfileSelfRecordSchema` gains the optional `avatarSource` string from `id.sifa.profile.self`, and `ProfileSelfWriteSchema` / `UpdateProfileSelfInput` accept `avatarSource: 'actor.rpg.sprite'` (or `null` to turn it off). `Profile.avatarSource` says where the resolved `avatar` comes from. New: `RPG_AVATAR_SOURCE` in `./rpg`, and the `useRpgStatus` hook with the `rpg.status()` query key. Also resyncs `src/jsonld/term-mappings.json` with sifa-lexicons.

## 0.19.78

### Patch Changes

- 3dc036f: Add `fetchRpgClaimable`, `RpgClaimableResponseSchema`, the `useRpgClaimable` hook and the `sifaQueryKeys.rpg.claimable()` key, for the Inbox item that shows how many rpg.actor items are ready to claim.

## 0.19.77

### Patch Changes

- 6ca9eac: Add funder-format CV documents under `/resume`: `profileToFunderCv` maps a profile and a pick of items to an NIH Biographical Sketch or ERC Part B1 CV document, with the funders' item limits in `FUNDER_CV_GROUPS`, a `funderCvSelectionSchema` that enforces them, and helpers to list candidates, pre-select defaults and find picks that are not the profile's own visible records.

## 0.19.76

### Patch Changes

- 997a639: Add opt-in OpenAlex citation counts: `citationCount` and `openAlexId` on `ProfilePublication` and `PublicationView`, the `openAlexWorkUrl` formatter, and `/api/settings` fetchers and hooks (`fetchUserSettings`, `updateUserSettings`, `useUserSettings`, `useUpdateUserSettings`, `UserSettingsSchema`) including the new `showCitationCounts` preference.

## 0.19.75

### Patch Changes

- f35adee: Add the personal-site activity preset: `SiteActivityPreset` with `matchesSiteActivityPreset`, tag helpers and Zod schemas; `fetchActivityPreferences`, `updateActivityPreferences` and `fetchSiteActivityPreset` with matching hooks; and `categories`, `tags` and `preset` filters on `fetchActivityFeed`.

## 0.19.74

### Patch Changes

- 9162181: Add `worn` to `RpgItemStatusSchema`: whether the viewer's rpg.actor character wears a claimed item. Defaults to `false` when the API does not send it.

## 0.19.73

### Patch Changes

- f59fe5d: `hasPersonalProfileContent` no longer counts the about text. It is seeded from the Bluesky bio at sign-in, so organization accounts carry one too and the org claim flow treated them as having a personal profile to keep.

## 0.19.72

### Patch Changes

- 81a5170: Add `ProjectEventView` and the optional `events` field on `ProfileProject`: the calendar events a project organized or hosted, with display fields the AppView resolves from the referenced event records (sifa-lexicons 0.14.0).

## 0.19.71

### Patch Changes

- 8dbe117: Add `EmploymentVerificationRecordSchema` and `resolveEmploymentVerification` for the `id.sifa.verification.employment` records Sifa's issuer writes, and bring `OrgEmploymentAttestationRecordSchema` to the lexicon 0.13 shape (optional position and snapshots, token status and source).

## 0.19.70

### Patch Changes

- ee42367: Add `PositionOrgVerification` and the optional `orgVerification` field on `ProfilePosition`, the organization attestation the AppView returns per position.

## 0.19.69

### Patch Changes

- fa01eca: Add the organization employment-attestation query layer: `createOrgAttestation`, `offboardOrgAttestation`, `revokeOrgAttestation`, `fetchOrgAttestations`, `fetchAttestationRequests`, `rejectAttestationRequest`, `requestEmploymentConfirmation` and their hooks, with `sifaQueryKeys.org`.

## 0.19.68

### Patch Changes

- a84e8b6: Add `fetchVerificationLog` and `useVerificationLog` for the per-position employment-verification log served by `GET /api/verification/:did/:positionRkey`, with the `VerificationLogEntry` and `VerificationEventKind` types.

## 0.19.67

### Patch Changes

- 1c537ff: Give a marque domain registration ("Registered atmoco.at") a link: `toStreamCardVM` now sets `sourceUrl` to `https://<domain>` for `at.marque.domain`, so the card and its content resolve to the registered site instead of rendering unlinked. Non-domain values are left unlinked.

## 0.19.66

### Patch Changes

- e7edc1f: rpg: Weekend Shirt description updated to rpg.actor's current text (adopted with the new `rpg:sync-catalog` script).

## 0.19.65

### Patch Changes

- 8202366: Document that `PendingEndorsement.cid` is now filled by the AppView for endorsements indexed without one, and is only absent when the endorser's PDS could not be read in time.

## 0.19.64

### Patch Changes

- f78ba0d: rpg: Leather Briefcase is the item for listing a job; the Sifa Suit is held back for a later confirmed tier.

## 0.19.63

### Patch Changes

- 129948c: rpg: real rpg.actor item catalog (ids, titles, types, image CIDs). Item ids are renamed to match rpg.actor's item cores (`sifa_suit`, `speaker_mic`, `strapped_books`, `dev_hoodie`, `doctoral_cap`, `weekend_shirt`, `lab_coat`); no gifts exist yet, so nothing references the old ids. `RpgItemSchema` gains required `assetCid` and `iconCid`, optional `channels`, and accepts `kind: 'overlay'`.

## 0.19.62

### Patch Changes

- 8310452: rpg: add `rpgGiveRkey`, `rpgActorCharacterUrl`, `rpgActorWearUrl` and `RPG_ACTOR_URL` for deep links into rpg.actor.

## 0.19.61

### Patch Changes

- a6907ff: `parsePresentationDuration` now converts hours to minutes ("3 hours" is 180, "40 minutes - 4 hours" is 40 to 240). Before, the unit was ignored, so "3 hours" read as 3 minutes.

## 0.19.60

### Patch Changes

- b6f0046: Add the `id.sifa.defs#colleague` confirmation relation, and type colleague confirmations on `ProfilePosition` (`confirmations` with the confirmers, and `viewerConfirmation` for the signed-in viewer). Add `fetchViewerPositionConfirmations`, which reads the signed-in viewer's confirm state for each of someone's positions.

## 0.19.59

### Patch Changes

- 3643491: Export `companyPageRichness`, `COMPANY_PAGE_MIN_DESCRIPTION_LENGTH`, `COMPANY_PAGE_ROSTER_MIN_MEMBERS` and the `CompanyHqFacts` type from the main entry, next to `isCompanyPageIndexable`. `CompanyFirmographics.hq` is now typed as `CompanyHqFacts`, so an interface-typed HQ view (such as sifa-web's) is assignable.

## 0.19.58

### Patch Changes

- fbf00b6: `isCompanyPageIndexable` now applies the organization-page richness line: a page is indexable when it is claimed, when it has at least 5 Sifa members, or when it has at least 5 real facts (a description of 40+ characters, logo, headcount, founded, location, external link, non-inferred industry; one Sifa member adds a bonus point). A Jev-inferred industry (`industrySource: 'jev'`) no longer counts. Adds `companyPageRichness`, `COMPANY_PAGE_MIN_DESCRIPTION_LENGTH` and `COMPANY_PAGE_ROSTER_MIN_MEMBERS`, and the optional `industrySource`, `country`, `hq`, `externalLinks`, `memberCount` and `claimed` inputs.

## 0.19.57

### Patch Changes

- bfa979c: Following feed: builds carry `contentHash`, a fingerprint of their items. `isNewerFollowingFeed(shown, latest)` now takes the builds (`builtAt` and `contentHash`) and is only true when the newer build shows different items, so clients stop offering a rebuild that found nothing new. `useFollowingFeedVersion` returns `{ builtAt, contentHash }`.
- 5df894e: Search: `SearchResponse` gains optional `suggestions` (zero-result "did you mean" matches, typed as `ProfileSearchSuggestion`), `ProfileSearchResult` gains optional `openTo`, and `fetchSearchProfiles` accepts `skill` and `country` as a string or an array, sent as repeated query params.

## 0.19.56

### Patch Changes

- 5dae48a: Declare the optional `verificationBadges: AccountVerification[]` field on `Profile`, `SuggestionProfile`, `ProfileSearchResult` and `FollowProfile`, matching what the API already returns. `FollowProfileSchema` now parses and keeps the field, dropping badges from providers this version does not recognize instead of rejecting the row.

## 0.19.55

### Patch Changes

- a1dc5ed: `WriteResult` is now a union discriminated on `success`, so a response body `status` no longer collides with the HTTP `status` added to failed writes in 0.19.54. `WriteResult<TExtra>` takes the body fields as a type argument. On success, `status` has the body type (for example `'verification_sent' | 'sends_paused' | 'send_failed'` for `addOrgNotificationEmail`, `'active' | 'review'` for `submitOrgClaim`, `'verified' | 'pending'` for `verifyOrgDomain`). On failure, `status` is the HTTP status and `retryAfterSeconds` is still available. Narrow on `success` to read either. The exported result types that used to extend `WriteResult` (`CreateResult`, `FollowUserResult`, `ResetProfileResult` and others) are now type aliases with the same names.

## 0.19.54

### Patch Changes

- 9461d59: Roadmap copy: the notifications item now says "links an organization" instead of "links a company".
- a2a0b0b: Failed writes now report `status` on `WriteResult`, plus `retryAfterSeconds` on a rate-limited (429) write, read from the `Retry-After` header with `x-ratelimit-reset` as fallback. The error text falls back to `body.error` when the server sends no `message`, so a 429 no longer collapses to "Request failed (429)". `ExternalAccountWriteSchema` now trims `label` and drops a blank one instead of passing it through.

## 0.19.53

### Patch Changes

- 1c03a90: Add `streamCardContent` (plus `streamCardBodyContent` and `streamCardSubjectText`) to the stream module: the shared extraction of a stream card's real content string (an article title, a venue, an annotated page) and its link, so clients render the title next to the verb instead of the verb alone. Ports the logic web kept locally so web and app cannot drift.

## 0.19.52

### Patch Changes

- 0abad90: rpg: add `canCollect` to the status response (defaults to `false`) and enable the Doctoral Cap, now that education entries carry a structured EQF level.

## 0.19.51

### Patch Changes

- 94d1759: Fix `buildProfileWorksJsonLd` dropping co-authors and co-members: the JSON-LD works graph overwrote each work's `author`/`member` array with the profile owner reference, so publications with multiple contributors and projects with confirmed members emitted only the owner. It now references only the owner by `@id` and preserves the other contributors as full Person nodes.

## 0.19.50

### Patch Changes

- 70fc1ce: Following feed: the response now carries `builtAt` and `stale`, and a new empty reason `building` for a feed that is still being built. Add `fetchFollowingFeedVersion`, `useFollowingFeedVersion` and `isNewerFollowingFeed`, so a client showing a stale feed can offer the newer one. `useFollowingFeed` now reports a failed request as an error (retried by React Query) instead of succeeding with `null`.

## 0.19.49

### Patch Changes

- 1659f1e: Add Lexidraw, Leadsheet and Brickster to the app category map, activity tiers and URL patterns, and hide Leadsheet and Brickster drafts from the activity feed.

## 0.19.48

### Patch Changes

- 59fb767: Add `followingFeedFallbackApp`: when the default following feed comes back empty, it returns the busiest app the network is active on, so web and app clients can show that app's activity instead of an empty state.

## 0.19.47

### Patch Changes

- 096b536: `ACTIVITY_TIERS` and `ACTIVITY_VERBS` no longer validate their bundled JSON with zod at load time. The tests now check the JSON shape instead. `streamVerbSchema` moved to its own module and is still exported from the same entry points. Code that only reads the taxonomy or maps collections to verbs no longer loads zod.

## 0.19.46

### Patch Changes

- 19977d3: Add an `educationStart` look-ahead of 12 months to `DATE_LOOKAHEAD_MONTHS`, and `formatCredentialDateRange` for a credential's issue and expiry dates.

## 0.19.45

### Patch Changes

- f6d0234: The ESM build now emits one file per source module instead of one bundled file per entry point. Bundlers can now drop the modules a consumer does not import, so importing a formatter or taxonomy from the main entry no longer pulls in every zod schema. The public API, the subpath exports and the CJS build are unchanged.

## 0.19.44

### Patch Changes

- b17ce90: Add `getEducationLevelDisplay`, the one rule for showing an education level next to the degree: it returns the plain-language level label, or undefined when there is no valid level or the degree itself already names it (whole words, degree only). With no degree, the label stands in for it.

## 0.19.43

### Patch Changes

- bafaf1c: Tighten `DATE_LOOKAHEAD_MONTHS`: career start, project start and publication dates may lie up to 6 months ahead, talks up to 12 months.

## 0.19.42

### Patch Changes

- b3af55f: Add `DATE_LOOKAHEAD_MONTHS`, `isBeyondLookahead` and `isUpcomingStart` for per-kind profile date limits. `pickPrimaryPosition` no longer features a role whose start month has not arrived yet; `formatPositionDateRange` shows it as "Starts <month>".

## 0.19.41

### Patch Changes

- 8bd7a4f: Skill and language name sorts (`groupSkillsByCategory`, `groupSkillsBySubCategory`, `sortLanguagesByProficiency`) now collate with a fixed locale. Before, they followed the runtime's default locale, so a server and a browser with different locales ordered mixed-script names differently and React discarded the server-rendered profile as a hydration mismatch.
- 1195f95: `isSectionPopulated` no longer counts items the owner hid, so a section whose only entries are hidden drops out of the visitor view (nav, `getVisibleSectionIds`, exports). The involvement highlight tile without a role now shows the kind's readable heading (for example "Volunteering") instead of the raw lexicon token.

## 0.19.40

### Patch Changes

- 89fd5d1: `buildPersonJsonLd` now states an education entry's EQF level. A degree credential in `hasCredential` gets `educationalLevel` as a schema.org `DefinedTerm` (plain-language name, EQF level as `termCode`, the EQF as `inDefinedTermSet`). An entry with a level but no degree text is now emitted too, named after its level. `JsonLdEducation` gains `eqfLevel`, and the vendored term mappings are resynced from sifa-lexicons.

## 0.19.39

### Patch Changes

- a3503ad: Add rpg.actor to the app category map, activity tiers, and URL patterns. Character sprites (`actor.rpg.sprite`) and accepted equipment items (`equipment.rpg.item`) are now recognized activity and link to the player's rpg.actor page.

  Add the `received` and `styledCharacter` stream verbs so an accepted rpg.actor item reads "Received {item}" and a character sprite reads "Styled a character".

## 0.19.38

### Patch Changes

- 3a24ef6: Add the `./rpg` subpath (rpg.actor item catalog and unlock evaluation) and the `fetchRpgStatus` fetcher.

## 0.19.37

### Patch Changes

- 575dca4: Add a structured education level anchored to the European Qualifications Framework. `eqfLevel` (1 to 8) is now on the education record schema, the education write schema, and the education types. New taxonomy exports: `EQF_LEVEL_OPTIONS` and `EQF_LEVEL_LABELS` with plain-language labels, `getEqfLevelLabel`, `readEqfLevel` to narrow untrusted record data, and `suggestEqfLevelFromDegree` to suggest a level from a free-text degree such as "PhD", "doctoraat", or "MSc".

## 0.19.36

### Patch Changes

- 4d5ef8e: Add the user's own `role` to projects: on the project record and write schemas, `ProfileProject` and `ProjectView`.

## 0.19.35

### Patch Changes

- 4c40fb6: `course.education` is an at-uri (was a strongRef) and `CourseWriteSchema` accepts it, so any course can link to the Education or Career entry it was part of. `ProfileCourse` and `CourseView` gain `educationRkey`.

## 0.19.34

### Patch Changes

- 81ee8bc: Add `duplicateOrgs` to `AdminReviewQueues` (the `/api/admin/stats/review-queues` count), for the new duplicate-organisations admin review queue. Defaults to 0 and is folded into the derived `total`.
- b571db6: Add shared search-filter metadata so web and app render the same filters without drift: `SEARCH_FILTER_DEFS` (key/label/control/order/option-source per filter) plus literal English labels for the option taxonomies (`OPEN_TO_OPTIONS.label`, `OPEN_TO_TOKEN_LABELS`, `OPEN_TO_GROUP_LABELS`, `INDUSTRY_LABELS`, `getIndustryLabel`). Labels are canonical for consumers without an i18n layer (the mobile app); the web en.json English must match them.

## 0.19.33

### Patch Changes

- 218763c: Link versions of a publication: `relatedIdentifiers` on the publication record and write schemas and on `ProfilePublication` (DataCite relation vocabulary), and `groupPublicationVersions`, which folds a preprint under its published version and older releases under the newest.

## 0.19.32

### Patch Changes

- 88cde8e: Widen `FirmographicInput` / `buildFirmographicState`: `enrichmentText` is now optional and `country`, `links`, and `industry` can be passed, so Jev can classify orgs that have identity signal (name, domain, country, links) but no description. Empty arrays and blank fields are dropped from the state.

## 0.19.31

### Patch Changes

- f7683e0: Support courses the user taught: `role`, `startedAt`, `endedAt` and `position` on the course record and write schemas and on `ProfileCourse` / `CourseView`, plus the course-role taxonomy (`COURSE_ROLE_OPTIONS`, `getCourseRoleLabel`, `isTeachingCourse`, `splitCoursesByRole`).

## 0.19.30

### Patch Changes

- 8f2b6d8: Accept a partial date (`YYYY-MM` or `YYYY`) on a talk session (`presentationDelivery.date`), and add the `isValidPartialDate` validator to `/schemas/write`.

## 0.19.29

### Patch Changes

- 85110e2: Add `collapseContributors`, which reduces a long author/contributor list to the first N names plus a hidden count and keeps the profile owner visible.

## 0.19.28

### Patch Changes

- 26251c4: Add the owner-editable `companyType` field to the org-profile schemas (read, write, claim, settings) and `OrgProfileView`, mirroring `companySize`. The self-declared organisation form; registry `legalForm` and AI-derived type are layered separately by the AppView.

## 0.19.27

### Patch Changes

- 13ca40d: Expand the Jev `ORG_TYPE_TAXONOMY` beyond the initial five to cover real org forms (cooperative, foundation, research institute, healthcare provider, professional association, religious, political, self-employed), and clarify the org-type question asks for the org's form, not its industry sector.

## 0.19.26

### Patch Changes

- 55c7e2b: Restrict URL schemes in `optionalUrl()` and `formatDisplayUrl()` to http(s) plus a known-safe non-web set (`mailto:`, `tel:`, `dns:`). `optionalUrl()` now drops any other scheme via `httpUrlOrNull` instead of storing anything `new URL()` can parse, and `formatDisplayUrl()` returns an empty `href` for a scheme outside that set so a non-web scheme is never surfaced as a navigable link.

## 0.19.25

### Patch Changes

- 53549ef: Add `formatIsoTitle(dateString)` — returns a canonical ISO-8601 instant for a valid date and `''` for an invalid one, for `<time title>` tooltips. Guards against `new Date(x).toISOString()` throwing `RangeError: Invalid time value` on a bad timestamp.

## 0.19.24

### Patch Changes

- eae8365: Add the `@singi-labs/sifa-sdk/jev` subpath: TypeSafe System One (Jev) question builders, taxonomies, answer schemas, and threshold predicates for organisation dedup (Noul) and firmographic classification (Choice). Pure and network-free; the `systemOne` call itself stays server-side in sifa-api.

## 0.19.23

### Patch Changes

- 61095ce: Two more per-app feed verbs and a Keytrace subject. at.fund endorsements read "Supported" (the endorsed person, a bare-DID subject, resolves like a follow). Keytrace claims read "Verified {account}" and expose the external account (its label + profile URL) as the subject, so the line names and links the account whose ownership was proven, instead of a bare "Shared".

## 0.19.22

### Patch Changes

- 9ebd1e0: Give several apps their own activity verb instead of the generic "Shared": Streamplace livestreams read "Streamed", atstore reviews "Reviewed", Pckt posts "Wrote", Grain galleries "Posted", Beacon check-ins "Was at", and You&Me connections "Met with" (was "Followed"). The You&Me person subject now folds the api-resolved handle/display name, so "Met with {name}" links to the profile.

## 0.19.21

### Patch Changes

- b921408: Resolve a record-derived activity `sourceUrl` even when the item's uri carries no DID. `resolveSourceUrl` previously bailed whenever `didFromUri` found nothing, which dropped the link on surfaces that key an item by handle (the following feed). A Standard site's URL comes from the record (`siteUrl` + `path`), not the author DID, so it now resolves there too; DID/handle-only patterns (Bluesky permalinks) still yield no link when neither is present.

## 0.19.20

### Patch Changes

- 3168b4f: Resolve the person referenced by a follow (or any bare-DID subject) on the activity line. `ActivityItem` gains `subjectHandle` and `subjectDisplayName`, and `withResolvedSubjectMeta` now folds them onto a `person` subject, so the two-tier line can read "Followed {name}" and link to the profile instead of "Followed someone". sifa-api sets the fields by resolving the DID.

## 0.19.19

### Patch Changes

- 81b7748: Fix Bluesky posts with a caption AND an embed rendering as a bare text box. `applyBskyPost` now lets the embed (image / external link) win the body kind over the caption text, carrying the caption on the media/link body's `text`. Previously a captioned photo or link post got a `text` body, so the stream dispatch rendered the caption alone and dropped the image or link preview.

## 0.19.18

### Patch Changes

- c553c7d: Show what a Margin note annotated. Reads a W3C-annotation `target` (title + http source) as the line's subject, and adds an `annotated` verb (mapped to `at.margin.note` / `at.margin.annotation`), so a Margin line reads "Annotated {page title}" linked to the page instead of a bare "Shared". Generic to any annotation-shaped record.

## 0.19.17

### Patch Changes

- 3d54e9e: Surface a domain registration's content on the two-tier line. Adds a `registered` verb (mapped to `at.marque.domain`) and reads a record's `domain` field in the generic text extractor, so a Marque line reads "Registered {domain}" instead of the meaningless "Shared: active".

## 0.19.16

### Patch Changes

- 6d2034e: Drop the app name from activity verb titles ("Shipped on Tangled" becomes "Shipped", "Shared on X" becomes "Shared", etc.). The two-tier line already shows the app in its source pill, so repeating it was redundant and truncated to "Shipped on..." on narrow mobile screens. Relational verbs keep their preposition, which points at the subject the line renders after them ("Commented on {doc}"), not the app.

## 0.19.15

### Patch Changes

- ee5c6dd: Expose a subject for relational lines so connector verbs never dangle. The RSVP transform now sets the event as the view model's subject (so "RSVP'd to {event}" reads as a sentence), reply records resolve their `reply.parent` as the subject, and the api-resolved `subjectTitle` / `subjectUrl` fold onto a record subject (with a new optional `url`) so a comment reads "Commented on {doc}" and links to it. Adds `subjectTitle` / `subjectUrl` to `ActivityItem`.

## 0.19.14

### Patch Changes

- c38622d: Relational verb copy for the two-tier line. Adds `commented`, `replied`, `rsvped`, `liked`, `followed`, and `bookmarked` verbs, and a connector-aware title so a relational item reads as a sentence with the subject the line renders after it ("Commented on {doc}", "RSVP'd to {event}", "Joined {community}"). The connector is dropped when no subject is referenced, so the phrase never dangles. Memberships now read "Joined {app}" instead of "Shared on {app}", and a YouAndMe connection reads "Followed" rather than "Joined".

## 0.19.13

### Patch Changes

- 3538c12: Add `isRelationalActivity(nsid)` and use it in the two-tier policy: a relational activity (comment, reply, RSVP, like, follow, endorsement, membership, bookmark) never renders as a rich card, even when it carries media, so the compact line shows what was acted on and links out instead of reproducing someone else's content. Kept as a curated code-level signal, so the public activity-tiers data and the profile surfaces that consume it are unaffected.

## 0.19.12

### Patch Changes

- 180aa45: Add `isSelfAuthoredRich` / `renderAsLine`: the two-tier timeline policy over `StreamCardVM`. A view model renders as a rich card only when it is the actor's own creation (`tier === 'creation'`) and carries rich body or media; everything else (relational actions, thin text posts) renders as a compact line.

## 0.19.11

### Patch Changes

- f6f5cb0: Add `parseEndorsementComment` and `formatRelationship` (from `/format`): split a stored endorsement comment's `[relationship: detail]` prefix into a friendly relationship label and the endorser's note, so clients never render a raw `[co_authored]` token. Ports the existing web logic into the SDK so web and app share one implementation.

## 0.19.10

### Patch Changes

- 6b4e58d: `fetchPendingEndorsements` now attaches a native service-auth Bearer when `config.getAuthToken` is set, so the native app can read its endorsement inbox. Web keeps using its session cookie. Exports `PENDING_ENDORSEMENTS_LXM` (`id.sifa.endorsement.getPending`), which must match the sifa-api endpoint's method binding.

## 0.19.9

### Patch Changes

- ec86161: Add `createEndorsementConfirmation` to the `/atproto` write helpers: writes an `id.sifa.endorsement.confirmation` record directly to the endorsee's PDS, with an optional `skill` strong ref for the confirmed skill. Adds the `AtprotoRecordWriteAgent` structural agent type for custom-collection writes that the convenience methods do not cover.

## 0.19.8

### Patch Changes

- aaa6941: Refresh `src/jsonld/term-mappings.json` from sifa-lexicons.

  The lexicons gained `doi` and `type` on `id.sifa.profile.publication`
  (sifa-lexicons#101), so `doi` is now a real lexicon field rather than an
  AppView-only one, and `type` maps to `dcterms:type` / `schema:additionalType`
  as a `closeMatch`. The committed copy had not been re-synced, which is what the
  nightly "Term mappings drift" job has been reporting.

## 0.19.7

### Patch Changes

- 6f823d4: Following feed: source-tab support. `fetchFollowingFeed` / `useFollowingFeed` accept `app` to restrict the page to one app, and the response now carries `apps` (the apps the viewer's network is actually active on, most active first) plus `reason` when the page is empty. A selected app drops `includeBluesky`, since a tab decides that on its own, and `app` is part of the query key so each tab caches separately. Adds `FollowingFeedResponse`, `FollowingFeedApp` and `FollowingFeedEmptyReason`.

## 0.19.6

### Patch Changes

- 984ab1f: Recognize AT Commons (`eu.atcommons.member`) as a Social app: category map entry, creation-tier lexicon, and a members-directory URL fallback.

## 0.19.5

### Patch Changes

- 6c3defb: Add a `name` to the `location` Place in presentation Event JSON-LD. The
  structured-address branch emitted an `address` with no `name`, which Google
  Search Console flags as "Missing field 'name' (in 'location')". The name is
  composed from locality, region, and the readable country name (e.g. "Rotterdam,
  South Holland, Netherlands").

## 0.19.4

### Patch Changes

- 5218c06: Add `addresses`, `companySize`, `links`, `industries`, `founded`, and `aliases` to `OrgClaimRequestSchema`, so the claim wizard can seed a company's PDS record from firmographics at claim time. sifa-api's `claimBodySchema` already accepts these; this restores the "mirrors it exactly" contract (the claim schema was the last org schema not yet extended). Link urls are http(s)-only and `founded` is shape-validated (year / YYYY-MM / YYYY-MM-DD).

## 0.19.3

### Patch Changes

- db875cb: Add the self-declared `industries`, `founded`, and `aliases` fields to the `OrgProfileView` response type (and a new `OrgIndustryView`), so consumers can render them. The write/record/update-request schemas already carry these fields; the view type (the shape of the org profile on the profile resolve) had been missed, which left it out of sync with sifa-api's `OrgProfileView`.

## 0.19.2

### Patch Changes

- b3399e9: Add an `includeBluesky` opt-in to `fetchFollowingFeed` and `useFollowingFeed` (default off). When true the fetcher sends `?includeBluesky=true`, and the flag is part of the query key so the two variants cache independently.

## 0.19.1

### Patch Changes

- 64a93a7: Reconcile the org-profile schemas with sifa-api and add the self-declared company narrative fields.

  - `OrgProfileUpdateRequestSchema` (the body sent by `updateOrgProfile` / `useUpdateOrgProfile`) now carries `addresses`, `companySize`, and `links`, matching sifa-api's `profileBodySchema`. These were accepted by the endpoint since the org-page buildout but missing from the request schema, forcing callers to bypass the typed contract.
  - `OrgProfileWriteSchema` field caps now mirror the sifa-api `orgAddressSchema` / `orgLinkSchema` exactly (country 255, postalCode 64, region/locality 255, street 2048, address name 255, companySize 64, link name 255) and the link url is restricted to http(s). Array caps intentionally stay at 10 (the owner-editor limit) even though the endpoint tolerates 20.
  - `OrgProfileRecordSchema`, `OrgProfileWriteSchema`, and `OrgProfileUpdateRequestSchema` all gain the self-declared `industries` (array of industry/domain pairs, same shape as the person profile), `founded` (year / YYYY-MM / YYYY-MM-DD), and `aliases` ("also known as" names). Registry-sourced facts (LEI, registration number, legal form, ticker, status) are not self-declared and stay out of these schemas.

## 0.19.0

### Minor Changes

- dd24274: Cross-app following feed client. `fetchFollowingFeed` + `useFollowingFeed` now call the reworked `/api/following/feed` (the cross-app aggregate of what other apps your connections use; Bluesky is excluded server-side) and return an `ActivityFeedResponse`. Adds `SifaApiConfig.getAuthToken`, which native clients supply to attach an AT Protocol service-auth Bearer (web keeps using its session cookie), and author fields (`authorHandle` / `authorDisplayName` / `authorAvatar`) on `ActivityItem` so multi-author feeds can show who posted. Replaces the deprecated `getFollowingFeed` fetcher and the old infinite-query `useFollowingFeed`, which pointed at the reverted endpoint.

## 0.18.22

### Patch Changes

- 57e4e43: Add `followUser` and `unfollowUser` to the `/atproto` write helpers, alongside
  the like/repost helpers. Same structural-agent pattern: the consumer passes its
  authenticated agent, the SDK writes the follow (or deletes it) on the user's PDS.

## 0.18.21

### Patch Changes

- 52000ad: Add the `@singi-labs/sifa-sdk/atproto` subpath: dependency-free write helpers
  (`likeRecord`, `unlikeRecord`, `repostRecord`, `unrepostRecord`) that take a
  consumer-provided authenticated agent and write records directly to the user's
  PDS. This is the shared write service layer for native-direct interactions; reads
  stay on the sifa-api HTTP client. The agent is described structurally, so the
  subpath adds no `@atproto/api` dependency.

## 0.18.20

### Patch Changes

- b5219f8: Expose `agentRef` on the profile view types (`ProfilePosition`, `ProfileEducation`, `ProfileCertification`, `ProfileVolunteering`, `ProfileHonor`, `ProfileCourse`, `ProfileInvestment`, `ProfileInvolvement`) so consumers can read the canonical nested org reference the AppView emits (#511). Additive optional field, typed as `AgentRef`.

## 0.18.19

### Patch Changes

- 62afc7f: Add `claimerDisplayName` to `GivenConfirmation` so the "Things you have confirmed" surface can render a name instead of a bare handle.

## 0.18.18

### Patch Changes

- e526120: Honor the user-flagged primary record in `buildProfileHighlights`. A record flagged `primary` now wins over the automatic latest/soonest pick for talk, publication, education, project, and involvement (via `pickPrimaryFlagged`), matching the profile page's per-section primary toggle. Keeps the shared Highlights builder in sync with the sifa-web behavior so the personal-site renderer honors the same overrides.

## 0.18.17

### Patch Changes

- 17cec21: Add `buildProfileHighlights`, the shared selection and labeling logic for the profile "Highlights" block (one ongoing or most-recent record per section: talk, publication, career, education, project, involvement). Consumed by both the sifa-web profile page and the personal-site renderer so the two surfaces feature the same records with the same labels, dates, and co-people. Also exports the `formatSpanDate` / `formatSingleDate` / `formatEventDate` helpers and the `ProfileHighlightTile` / `ProfileHighlightSection` / `ProfileHighlightStatus` / `ProfileHighlightsInput` types.

## 0.18.16

### Patch Changes

- 61d0b3e: Add per-section primary selection for the profile Highlights block. New
  `pickPrimaryFlagged` picker (shared, eligibility-parameterized), generic
  `setSectionPrimary`/`unsetSectionPrimary` fetchers and `useSetSectionPrimary`/
  `useUnsetSectionPrimary` hooks keyed by section, the `primary` field on the
  education, publication, presentation, involvement, and project view types, and
  `isPrimary` on their record schemas. Backs singi-labs/sifa-web#1983.

## 0.18.15

### Patch Changes

- fadc736: Inbox polish: add `endorserDisplayName` and `endorserAvatar` to `PendingEndorsement`
  so the endorsement inbox can render a person rather than a bare handle, and add
  `dismissUnlinkedPosition` + `useDismissUnlinkedPosition` for dismissing an
  unlinked-company task (invalidates the unlinked-positions list and the inbox
  counts on success).

## 0.18.14

### Patch Changes

- 0947aa7: Add `cid`, `endorsementCount`, `endorsed`, and `endorsedAs` to `SkillView`. The AppView already serves these on each skill; TS consumers can now read the endorsement summary without casting.

## 0.18.13

### Patch Changes

- 5f17877: Add the shared `agentRef` entity-reference: `agentRefSchema` (with `AgentRef` type) mirroring `id.sifa.defs#agentRef`, and the `resolveAgentRef` dual-read resolver (object-level precedence, nested wins over the legacy flat fields). Primitives for the flat-to-agentRef record migration; no record schema references it yet.

## 0.18.12

### Patch Changes

- e9becae: Add the unified-inbox query layer: `fetchInboxCounts`/`useInboxCounts` (with the
  `InboxCounts` type) for the header bell badge, plus `fetchUnlinkedPositions`/
  `useUnlinkedPositions` and `fetchProfileCompleteness`/`useProfileCompleteness` for
  the two new "open task" providers. Adds the `inbox.counts()`,
  `position.unlinked()` and `profile.completeness()` query keys, `cookieHeader`
  options on the pending/given confirmation and pending endorsement fetchers for RSC
  server-side calls, and `inbox.counts()` cache invalidation on the confirmation and
  endorsement mutation hooks so the bell badge stays in step with resolved tasks.

## 0.18.11

### Patch Changes

- 9cd5fcf: Add `claimed` to actor cards (`ActorCard`, `CoSpeakerView`, `ProjectMemberView`) and an `actorShowsIdentity(actor)` predicate. A person named on someone's record shows their name and profile link when confirmed or when they hold a claimed Sifa account; otherwise it stays a bare handle.

## 0.18.10

### Patch Changes

- 2d19d74: Move the Skills section to the end of the Experience block. `ALL_SECTIONS` now orders skills after publications (career, projects, talks, publications, skills) instead of right after career, so every surface driven by the section model (profile nav, Markdown/DOCX/print exports, personal-site renderer) reflects the new order.

## 0.18.9

### Patch Changes

- f45268a: Sort ongoing involvement entries first within each heading group. `groupInvolvementByHeading` now floats entries with no end date to the top (then by end date, then start date), matching the current-first ordering used by positions and education. Previously a recently-ended role could sort above a long-running current one.

## 0.18.8

### Patch Changes

- 931e0e2: Add atmob (pastes), tokono (video), and portable (community membership) to the app category map, activity tiers, and URL patterns. atmob pastes resolve to the atmob.in `?uri=` viewer; tokono videos and portable memberships render non-clickable.

## 0.18.7

### Patch Changes

- 9067b37: Add per-item activity hide: `hideActivityItem`, `unhideActivityItem` and `fetchHiddenActivityItems` fetchers, the `useHideActivityItem`, `useUnhideActivityItem` and `useHiddenActivityItems` hooks, and the `hidden` flag on `ActivityItem`. Until now activity visibility was controllable at app or category level only, so hiding one off-topic post meant hiding the whole app.

## 0.18.6

### Patch Changes

- ebd5ff6: Fix two issues in the `/resume` JSON Resume emitter shipped in 0.18.5.

  `volunteer[].organization` and `education[].institution` fell back to an empty string when a record carried no usable name, which contradicted the omit-empty contract and renders as a blank organization line in a CV template. Both fields are optional in the emitted document now and the key is omitted instead.

  `basics.image` and `basics.profiles[].url` skipped the caller's sanitizer that every other user-authored string passes through, so a consumer supplying DOMPurify got partial coverage.

## 0.18.5

### Patch Changes

- b3801cd: Add a `@singi-labs/sifa-sdk/resume` subpath that emits JSON Resume v1.0.0 from a Sifa profile.

  `profileToJsonResume(profile, options)` is a pure mapper with no fetching and no DOM, alongside the existing JSON-LD emitter. Hidden records are dropped, keys are omitted rather than emitted empty, and dates are trimmed to the `YYYY`/`YYYY-MM`/`YYYY-MM-DD` forms JSON Resume accepts. Fields with no JSON Resume counterpart (endorsements, confirmations, involvement, investments, presentations, courses) are dropped rather than smuggled into a nearby field.

  Unlocks CV tooling that already consumes JSON Resume, including the Typst CV templates on Typst Universe.

## 0.18.4

### Patch Changes

- de8a3a7: Add `SELF_APP_ID` and `excludeSelfApp` for the synthetic Sifa entry in `activeApps`. The AppView injects a Sifa entry into a claimed profile's `activeApps` so external consumers of the public profile data can show Sifa as a platform; first-party surfaces filter it out with `excludeSelfApp`.

## 0.18.3

### Patch Changes

- 2215e7a: Add GreenGale (blog posts) and Kut (community memberships) to the app category map, activity tiers, and URL patterns. GreenGale entries link to `/{handle}/{rkey}`; Kut memberships link to the joined community, parsed from the membership's `community.uri`.

## 0.18.2

### Patch Changes

- 7203920: Add Ask Everything (askeverything.app) to the app category map, activity tiers, and URL patterns. `app.askeverything.feed.answer` is Q&A-tier authored content; cards link to the author's Ask Everything profile.

## 0.18.1

### Patch Changes

- 065cdd6: Add Dropanchor (app.dropanchor.checkin) to the app category map, activity tiers, and URL patterns. Check-ins are categorized as Places and link to https://dropanchor.app/checkin/{rkey}.

## 0.18.0

### Minor Changes

- 4c9ab70: Add Certified badge enrichment, and surface accepted badges the person received.

  `CertifiedDetailsView` (badge title, description, icon, type, plus resolved recipient / issuer / group accounts) is added to the `ActivityItem` input and `StreamCardVM`, validated in `streamCardVMSchema`, and passed through the transform.

  `app.certified.badge.response` gains an activity tier and a visibility rule. A badge response is the recipient's own accept or decline of a badge someone else awarded them: an accepted one is a credential the person holds and now renders, a rejected one stays hidden.

  Taxonomy version 1.2.0 to 1.3.0.

## 0.17.0

### Minor Changes

- 0a27055: Carry hypercert contributor and attachment detail through the stream card transform.

  sifa-api hydrates `hypercertDetails` onto an `ActivityItem`, but `toStreamCardVM` dropped it, so stream cards silently fell back to a bare contributor count while the activity page rendered the full credit roll.

  Adds `HypercertDetailsView` (plus its contributor and attachment shapes) to the `ActivityItem` input type and to `StreamCardVM`, validates it in `streamCardVMSchema`, and passes it through the transform before the body-variant switch so every card kind keeps it.

  Contributor `identifier` values are GitHub profile URLs in every record sampled, not DIDs, so they do not resolve to Sifa profiles.

## 0.16.0

### Minor Changes

- 9641f66: Add activity-tier entries for the eight collections the new impact-funding and PinkSea apps scan.

  Every collection sifa-api scans needs an entry in `activity-tiers.json`, or `getActivityTier` reports it as `filtered` and sifa-api's taxonomy-reconciliation test fails. All eight are `creation`: hypercert claims, collections, and evaluations; Certified badge awards and memberships; Impact Indexer review comments; and PinkSea oekaki.

  Taxonomy version 1.1.0 to 1.2.0.

## 0.15.0

### Minor Changes

- 7c65cfa: Add the `Impact` and `Art` app categories and map four new apps onto the taxonomy.

  `APP_CATEGORIES` gains `Impact` (Phosphor `Certificate`) and `Art` (Phosphor `PaintBrush`), and `APP_CATEGORY_MAP` gains four app ids so sifa-api's registry can carry entries for them:

  - `hypercerts` → `Impact` — `org.hypercerts.claim.activity`, `org.hypercerts.collection`, `org.hypercerts.claim.evaluation`
  - `certified` → `Endorsements` — `app.certified.badge.award` and `app.certified.actor.membership`
  - `impactindexer` → `Reviews` — `org.impactindexer.review.comment`
  - `pinksea` → `Art` — `com.shinolabs.pinksea.oekaki`

## 0.14.7

### Patch Changes

- 579e48f: `buildMetaDescription` no longer repeats the current-role line when the headline already equals it, so a profile whose headline is "Title at Company" gets a single clause instead of "Title at Company · Title at Company".

## 0.14.6

### Patch Changes

- e483111: Add `isRoleLineRedundant(headline, roleLine)` profile predicate. Lets surfaces suppress the derived "{title} at {company}" line when it merely repeats the freeform headline (common after LinkedIn import), preventing a doubled tagline.

## 0.14.5

### Patch Changes

- 05654e7: Export `PUBLICATION_TYPE_OPTIONS`, `PUBLICATION_TYPE_LABELS`, `getPublicationTypeLabel`, `PublicationTypeOption`, and `normalizeDoi` from the package root. They shipped in the previous release but only inside the module tree, and the SDK has no `./taxonomy` or `./format` subpath, so no consumer could reach them.

## 0.14.4

### Patch Changes

- d63b68f: Accept `doi` and `type` on `PublicationWriteSchema`, matching the fields added to `id.sifa.profile.publication`. A DOI is normalized to its bare form on write, so a pasted `https://doi.org/...` and a `doi:` citation prefix both land as the identifier rather than three spellings of it. Adds the `PUBLICATION_TYPE_OPTIONS` taxonomy (ORCID's work-type vocabulary) and `normalizeDoi`, which now backs the JSON-LD publication builder as well.

## 0.14.3

### Patch Changes

- b9beb3f: `pickPrimaryPosition` now excludes hidden positions. A role the user hid from
  their public profile is no longer surfaced as the featured "current position"
  on profile cards, OG images, and JSON-LD. Hidden wins over `primary`, so a role
  flagged both hidden and primary is excluded rather than featured.

## 0.14.2

### Patch Changes

- 392961b: Add `orgLogoBlob` to `AccountSummary` so the account switcher can resolve a company account's uploaded logo through the shared company-logo resolution, matching its `/c/` page.

## 0.14.1

### Patch Changes

- 53e433e: Add `formatDisplayUrl(url, { path })` to the `format` module. Returns `{ display, href }`: a normalized display label (scheme, `www.`, query, hash and trailing slash removed, with a `full` | `firstSegment` | `none` path policy) and the full navigable URL. Guards `new URL()` (never throws, prepends `https://` for scheme-less input, keeps a `dns:` fallback). Truncation is left to the consumer (a view concern).
- 53e433e: Add optional `companyDomain` and `companyPublicId` to the `ProfilePosition` view type. The AppView resolves these for a durably-linked position so consumers can link a company name to its `/c/{domain}` page without re-resolving `entityRef`.

## 0.14.0

### Minor Changes

- e860f4b: Add `recentTalks` (title + rkey, up to 3 newest) to the speaker directory `SpeakerCard` type, so speaker cards can show what a person talks about and link to the talk page.

## 0.13.0

### Minor Changes

- a63dcf2: Add `fetchSpeakers` and `fetchTalks` fetchers for the speaker directory, backing the `/api/speakers` and `/api/talks` AppView endpoints. Exports the accompanying result types (`SpeakerCard`, `SpeakerGroup`, `SpeakersResponse`, `TalkRow`, `TalkSpeaker`, `TalkEvent`, `TalksResponse`, `SpeakerDirectoryFilters`) from `@singi-labs/sifa-sdk/query` and `@singi-labs/sifa-sdk/query/fetchers`.

### Patch Changes

- 48b9040: Add `countRecentActivity(days, windowDays, now?)` — a pure predicate that sums per-day activity totals within the last `windowDays` calendar days. Structurally accepts the query layer's `HeatmapDay[]`. Consumers use it to gate the profile Activity block: hide the block for visitors when a profile has too little recent activity, while owners always see it.

## 0.12.92

### Patch Changes

- 36e1dcf: Add the account-switcher query layer: `fetchAccounts` / `useAccounts` (list the accounts attached to the browser), the `switchAccount` fetcher (POST to activate one by DID), and the `AccountSummary` type.

## 0.12.91

### Patch Changes

- 92a81b1: Add `fetchTypeaheadActors` (in `@singi-labs/sifa-sdk/query`) for actor autocomplete. It typeaheads indexed Sifa profiles by partial name or handle against `/api/actor/typeahead`, returning `ActorCard[]`. Prefer it over `fetchSearchProfiles` for name/handle comboboxes: the search endpoint uses full-text matching, which misses handle prefixes and partial names.

## 0.12.90

### Patch Changes

- 90d1750: Point the package `bugs` URL and the README feedback link at sifa.id/feedback instead of the GitHub workspace issues.

## 0.12.89

### Patch Changes

- 3f74a55: Classify `pics.pixl.image` as a `creation`-tier record (app `pixl`) in the activity taxonomy. Without this the Pixl scan collection defaulted to `filtered`, which fails the registry/taxonomy reconciliation check in sifa-api. Follow-up to the initial Pixl onboarding.

## 0.12.88

### Patch Changes

- fe40ecc: Add Pixl (`pics.pixl.image`) to the app category map (Photos) and `COLLECTION_TO_APP`. Pixl (pixl.pics) is a photo-sharing app; it is auth-gated with no public per-record viewer, so no URL pattern is registered and its cards render non-clickable.

## 0.12.87

### Patch Changes

- bba2257: Prefer the resolved company `entityName` over the free-text `company` snapshot when deriving the meta description and JSON-LD `worksFor`. A corrected (or decoded) company name now shows in the profile's link preview and structured data instead of the value frozen into the position record.

## 0.12.86

### Patch Changes

- 1017699: Add `isLinkblogShareDocument` / `isLinkblogPublication` predicates (and the `SKYREADER_LINKBLOG_MARKER_URL` constant) on the `/publishing` subpath. They identify `site.standard.document` records that are shared external articles from a linkblog (e.g. Skyreader) rather than the user's own writing, so consumers can exclude them from activity and portfolio surfaces while leaving authored Standard.site posts untouched.

## 0.12.85

### Patch Changes

- e8747d2: Add name-pronunciation audio: `namePronunciationAudioUrl` on the `Profile` view, and `uploadNamePronunciationAudio` / `deleteNamePronunciationAudio` fetchers plus `useUploadNamePronunciationAudio` / `useDeleteNamePronunciationAudio` hooks (mirroring the avatar upload).

## 0.12.84

### Patch Changes

- dc884aa: Add `namePronunciation` to the profile.self record schema, write schema, `Profile` view type, and `updateProfileSelf` input. Free-form phonetic respelling of the user's name (e.g. `Foo-kuh`), capped at 64 graphemes.

## 0.12.83

### Patch Changes

- 5bbc607: Add optional `customDomain` to `OrgFloorVerdict`: whether the account's handle
  is a custom registrable apex domain, i.e. eligible to claim an org page. Lets
  the claim flow gate on eligibility up front instead of after the write.

## 0.12.82

### Patch Changes

- c544545: Add the `rss` app to APP_CATEGORY_MAP, categorized as Articles. Backs RSS and Atom feed ingestion in sifa-api, whose app registry throws at import when an app id has no category here.

## 0.12.81

### Patch Changes

- 5ef049e: Refresh roadmap metadata: point the GitHub ingestion item at the GitLab and org-repo follow-ups, point the RSS/Fediverse item at both tracking issues, and describe what each item has already delivered.

## 0.12.80

### Patch Changes

- fd88ee4: Add `fetchReceivedEndorsements` and `useReceivedEndorsements`: confirmed
  endorsements a DID has received, newest first, carrying the endorser's handle,
  display name and avatar. `fetchEndorsementCount` already hit this endpoint and
  threw the payload away; this returns it.

## 0.12.79

### Patch Changes

- 35e202b: Accept `authors` on `PublicationWriteSchema`. The field was absent, so the generic-record write endpoint stripped every co-author before the record reached the PDS. The lexicon field, the indexer, the claim flattening and the editor all existed; nothing joined them, and an object schema drops unknown keys without complaint, so saving reported success and wrote nothing.

## 0.12.78

### Patch Changes

- 0c631fd: This package is now the source of truth for the activity taxonomy, and `scripts/sync-activity-tiers.mjs` is removed.

  The script pulled `src/taxonomy/activity-tiers.json` from sifa-lexicons, but the two had drifted 60 entries apart: every substantive taxonomy change landed here, none upstream. Running the sync would have deleted real work.

  The taxonomy is editorial rather than protocol. None of it is published to a PDS, and it governs how Sifa renders records rather than what any record means, so it belongs with the rendering code that acts on it. It is now served at `https://sifa.id/.well-known/sifa-activity-tiers.json`.

  No API change: `ACTIVITY_TIERS`, `getActivityTier`, `getLexiconEntry`, `getTierMeta` and `getActivityTaxonomyVersion` are untouched.

- d8347a6: Add `fetchReciprocityCandidate` and `useReciprocityCandidate`: someone the
  signed-in user follows on Sifa whose skills they could endorse. The AppView
  does the picking (dismissals, blocks, has-a-skill, twelve-hour rotation), so
  this is a plain read. Returns `null` both when nobody is left to suggest and on
  failure, so a broken suggestion cannot break the page hosting it.
- 7b72f91: Add `AuthorSuggestion` and `ProfileView.authorSuggestions`, typing the owner-only co-author matches the AppView already returns. A suggestion joins to a publication contributor by verified ORCID iD and asserts nothing until the owner acts on it.

## 0.12.77

### Patch Changes

- 1f01fba: `groupSkillsByCategory` now accepts the lexicon's own ref form for `category` (`id.sifa.defs#technical`) as well as the bare token, so a skill record written to spec is no longer bucketed under "Other". Adds the underlying `normalizeSkillCategory` helper. `knownValues` is advisory in AT Protocol, so both forms are legal and readers have to handle both.

## 0.12.76

### Patch Changes

- dc439b8: Add company search: `fetchSearchCompanies`, `useSearchCompanies`, and the
  `CompanySearchResult` / `CompanySearchFilters` / `CompanySearchResponse` types.

  A category of its own rather than part of profile search, because the two rank
  differently and carry different filters, and a blended results page should
  render each section as it resolves instead of waiting for the slowest.

## 0.12.75

### Patch Changes

- 4fdc16f: Classify the Locale and pckt records Sifa scans in the activity taxonomy: `at.locale.project`, `at.locale.translation` and `blog.pckt.mini.post` are all `creation`. Without these entries `getActivityTier` defaults them to `filtered`, which contradicts the sifa-api registry scanning them.

## 0.12.74

### Patch Changes

- 3567655: Add a `Translations` app category (Phosphor `Translate`) and map two new apps: `locale` (localization projects and translation strings on locale.at) and `pckt` (microblog posts that have no `site.standard.document` twin).

## 0.12.73

### Patch Changes

- a3ae6f6: Fix cache invalidation in every mutation hook. `...options` was spread after the hook's own `onSuccess`/`onError`, so a consumer passing either callback replaced the internal handler and silently lost `invalidateQueries` — stale UI after a successful write, with no error anywhere. 52 mutation blocks across 22 files, plus a guard test that fails if the ordering is reintroduced.
- 96588d3: Recognise Zeens (zeens.app) photo collections. Adds the `app.photosky.` prefix to `COLLECTION_TO_APP`, the `zeens` URL patterns, the `Photos` category mapping, and a `creation` activity tier for `app.photosky.collection`.

## 0.12.72

### Patch Changes

- b21b2d3: Classify `pub.chive.eprint.submission` as a `creation` in the activity taxonomy. Without it `getActivityTier` reports Chive eprints as `filtered`, which fails sifa-api's taxonomy reconciliation check.

## 0.12.71

### Patch Changes

- c968833: Recognise Chive (chive.pub) eprints. Adds the `pub.chive.` prefix to `COLLECTION_TO_APP`, the `chive` URL patterns, and the `Research` category mapping.
- ce3a4d5: Add `investments` to the profile section model: `ALL_SECTIONS`, `SECTION_LABELS` and the has-content predicate. It sits directly after `involvement` as its own section, so consumers get the anchor, ordering and export label without hand-maintaining a parallel list.

## 0.12.70

### Patch Changes

- f65952b: Fix the investment fetchers, which pointed at `/api/profile/investment` — an endpoint sifa-api does not have. They now delegate to the generic record route (`/api/profile/records/id.sifa.profile.investment`), like every other collection without a bespoke handler. Adds `PROFILE_INVESTMENT_NSID`.
- 4b33a62: `TERM_MAPPINGS` is now derived from sifa-lexicons rather than maintained here.

  The same facts were hand-written in two repos: as `x-skos:*` annotations on the lexicons, and as a literal table in this package. Nothing checked that they agreed.

  The lexicons win, because their annotations are published to the authority PDS and are what a third party resolving `id.sifa.*` actually reads. `src/jsonld/term-mappings.json` is now a committed copy of the lexicons' generated document, refreshed by `pnpm sync:term-mappings` and drift-checked nightly against a fresh checkout of sifa-lexicons.

  No API change: `TERM_MAPPINGS`, `VOCABULARIES`, `expandCurie`, `mappingsForLexicon` and `isDeliberatelyUnmapped` all behave as before, and the existing tests pass untouched.

## 0.12.69

### Patch Changes

- 25caa06: Add the investment layer for `id.sifa.profile.investment`: the `ProfileInvestment` type, `ProfileInvestmentRecordSchema` and `InvestmentWriteSchema`, the role/stage/status taxonomy with labels, and create/update/delete fetchers plus their TanStack hooks. Capital positions only — board seats and advisory roles remain positions.

## 0.12.68

### Patch Changes

- 03dd0f1: Add `fediverse` to `APP_CATEGORY_MAP` (category `Posts`). Ingested Fediverse posts become a first-class app in the registry so users can toggle them off in their activity settings (sifa-workspace#378).

## 0.12.67

### Patch Changes

- a2d8716: Export `isOnBehalfOfApplicable` and `ON_BEHALF_OF_EMPLOYMENT_TYPES` from the package entry point. They shipped in 0.12.66 but were missing from both the taxonomy barrel and the root index, so consumers could not import them.

## 0.12.66

### Patch Changes

- bd4fa35: Add `onBehalfOf`, `onBehalfOfDid` and `onBehalfOfEntityRef` to the `ProfilePosition` type. The fields were added to `PositionView` and the schemas in an earlier release, but `ProfilePosition` is the type profile UIs actually render, so consumers could not read the disclosure.

## 0.12.65

### Patch Changes

- 8ae64a4: Add `ON_BEHALF_OF_EMPLOYMENT_TYPES` and `isOnBehalfOfApplicable()` to the employment-type taxonomy. Editors use it to offer the `onBehalfOf` disclosure only for board and advisory roles, where being someone's representative is meaningful. Derived from the `Governance & advisory` group so it cannot drift from the dropdown.

## 0.12.64

### Patch Changes

- 8f89f68: Add `buildProfileWorksJsonLd`, which returns the publications, talks, courses and projects on a profile as one JSON-LD `@graph`.

  These are separate entities rather than properties of the Person, so they belong in their own block. Each node references the Person by `@id` instead of repeating it, which keeps one Person in the graph rather than several partial copies for a consumer to reconcile. Owner-hidden works are excluded, and the function returns null when there is nothing to say so a caller can skip the script block entirely.

## 0.12.63

### Patch Changes

- b181c1c: Add the `onBehalfOf` representation disclosure to the position schemas and `PositionView`: `onBehalfOf`, `onBehalfOfDid`, `onBehalfOfEntityRef`, plus the view-only resolved `onBehalfOfEntityName`. Mirrors sifa-lexicons#88 and #90. Used for board seats held as a fund's representative, where the person answers to a third party.

## 0.12.62

### Patch Changes

- e40ef91: Add the governance and advisory employment types to the position taxonomy: `boardMember`, `boardObserver` and `advisor`. Mirrors sifa-lexicons#88. Board observer stays distinct from board member because an observer seat carries no vote. All three require a company name, since these roles are always at a named organization.

## 0.12.61

### Patch Changes

- 3382294: `buildPersonJsonLd` and `buildProfilePageJsonLd` accept a `canonicalUrl` option, and every Person now carries `alternateName`.

  `canonicalUrl` overrides the default `${baseUrl}/p/${handle}` for `url` and `@id`. Personal sites can be served from an arbitrary host, including a self-hosted custom domain, where that default path is not where the page lives. The own-company `@id` still points at the Sifa `/c/` origin, since that page lives on Sifa either way.

  `alternateName` emits the handle prefixed with `@`. The handle is how an account is identified across AT Protocol, so it belongs in the graph; sifa-page-renderer already emitted it and sifa.id did not.

## 0.12.60

### Patch Changes

- a9930a4: `buildPersonJsonLd` now emits a stable `@id` and links dual-facet accounts to their own company.

  Ports sifa-web #327, which landed after the `/jsonld` module was written and would otherwise have regressed when sifa-web adopted the SDK. The Person carries `@id` derived from `baseUrl`, so a `/c/` Organization's `founder` can point back at it. An account that opted into showing both a personal and a company face gets that company first in `worksFor` with a resolvable `@id`; without it a crawler reads the two pages as unrelated entities that happen to share a domain.

## 0.12.59

### Patch Changes

- 6ec7bd8: Add `buildMetaDescription`, moved from sifa-web.

  It derives a profile page's meta description from the headline, the current position and the location. It shares `pickPrimaryPosition` with the JSON-LD emitters, so the description and the JSON-LD `jobTitle` can no longer disagree about which position is current. Owner-hidden positions are excluded, matching the `/jsonld` emitters.

## 0.12.58

### Patch Changes

- e66e4d5: Add a `/jsonld` subpath: Schema.org JSON-LD emitters plus the lexicon-to-RDF term reconciliation that backs them.

  `buildPersonJsonLd`, `buildProfilePageJsonLd` and `buildBreadcrumbListJsonLd` are ported from sifa-web so sifa.id and page.sifa.id can emit one graph instead of two divergent hand-written ones. A `baseUrl` option supports a non-sifa.id canonical host.

  `buildPresentationJsonLd`, `buildPublicationJsonLd`, `buildCourseJsonLd` and `buildProjectJsonLd` are new. These collections previously emitted no structured data at all; a talk page emitted a four-property `CreativeWork` that dropped the event, date, role, location, co-speakers and slide or recording links.

  Two rules are enforced in the emitters rather than left to callers: owner-hidden items never reach structured data, and a person named on somebody else's record is emitted only when the naming is confirmed.

  `TERM_MAPPINGS` records which `id.sifa.*` terms correspond to terms in BIBO, schema.org, DCMI Terms, FOAF and W3C ORG, with SKOS match strengths and an explicit list of records Sifa deliberately does not map.

## 0.12.57

### Patch Changes

- ff0ec78: Add `locationSegments`, which splits a profile location into the ordered
  segments shown on a profile and marks which link to a search. Drops a segment
  that repeats its neighbour ("Oslo, Oslo, Norway" reads "Oslo, Norway") and
  drops blank segments with their separator. Only the country links today;
  locality and region render as plain text until search filters exist for them.

## 0.12.56

### Patch Changes

- 19535af: Add speaking engagements to the openTo taxonomy, so a profile can advertise it is available to be booked. Mirrors the new `id.sifa.defs#speakingEngagements` token, grouped under work alongside commissions and board positions.

## 0.12.55

### Patch Changes

- ebb3429: Add `subjectHandle` and `subjectName` to `RepoRecordLabel` so a caller can attach a resolved identity to records whose whole meaning is a relationship, name an untitled talk by its event, and give `id.sifa.meeting` a subject. A page listing 33 follows previously showed 33 identical rows over a column of `did:plc:` strings.

## 0.12.54

### Patch Changes

- 59ac102: Drop the `id.sifa.auth*` permission sets from `SIFA_REPO_GROUPS` and flag fallback labels. The auth lexicons are `permission-set` definitions, never written as records, so the group holding them promised a consent-management surface that could only ever come back empty; `consents-access` becomes `meetings` and `connections` becomes `people`. `RepoRecordLabel.isFallback` marks a label that is the collection leaf rather than the user's own data, so a surface can substitute its own wording instead of rendering a row that reads "follow".

## 0.12.53

### Patch Changes

- 523ca81: Label rules can read nested fields via dotted paths, and `id.sifa.profile.location` now uses them. The city lives under `address`, so the previous top-level-only lookup fell through to the collection leaf: the one item on a data-management page about where someone physically is showed them the bare word "location" and nothing else.

## 0.12.52

### Patch Changes

- d7176e8: Add the repo inventory layer: `SIFA_REPO_GROUPS` and `repoGroupForCollection` group `id.sifa.*` collections into user-facing buckets, `describeSifaRecord` turns a raw record into a one-line label without contributing any English of its own, and `fetchRepoInventory` / `deleteRepoRecords` / `repoExportUrl` plus the matching hooks back a repo data-management surface.

## 0.12.51

### Patch Changes

- 5ea3920: Add involvement `collaborators` and `sameAs`.

  Involvement is the fourth record type that can name another person, and it reuses `projectMemberRef` rather than a parallel def differing only in name: it is the same relation, people you did this with.

  `sameAs` lands on involvement and publication too, so a confirmed collaborator or author can keep their own entry for the same work without it being a second, unrelated one. Project and presentationDelivery already had it.

## 0.12.50

### Patch Changes

- 0ee41d5: Add `fetchGivenConfirmations` and `useGivenConfirmations`.

  The confirmation inbox lists only claims you have not answered, so once answered there was nowhere to see a confirmation, let alone withdraw it. `revokeConfirmation` shipped in 0.12.46 with no way to reach it.

  Each entry carries the name as it stood when confirmed alongside the name the record has now, so a rename shows as a difference rather than being silently overwritten, plus `confirmedStale` and `claimWithdrawn` for the two ways a confirmation stops matching reality.

  Revoking now invalidates this list as well as the pending one.

## 0.12.49

### Patch Changes

- 74052cc: Add `getAdminReviewQueues` fetcher and `useAdminReviewQueues` hook for the open counts of the three admin review queues (ideas, name corrections, pending companies) plus their total. Backed by `GET /api/admin/stats/review-queues`; shared query key means the admin nav pill and the review-queues page render from one request.

## 0.12.48

### Patch Changes

- 857c341: Add `endorsedAs` to `ProfileSkill`: names a skill was endorsed under where they
  differ from its current name. A rename keeps the same record, so endorsements
  follow it and stay counted; surfacing the original name is what stops a rename
  quietly laundering an endorsement.

## 0.12.47

### Patch Changes

- 13c2e0f: Add `sameAs`, the link to the same thing recorded on someone else's profile.

  `projectRef` was documented as the link to a canonical `id.sifa.project.self` and then widened in 0.12.45 to also mean "another person's entry for the same work". Those are different relations, and the same trick could not be repeated on `presentationDelivery`, where `presentationRef` already means "an instance of that talk".

  So one generic `sameAs` on both, for the same reason `id.sifa.confirmation` is one record type rather than four. `projectRef` goes back to the composition link it was documented as.

  `externalRecordRef` rather than `strongRef`: the CID must be optional and advisory, because the other person keeps editing their record and that must not invalidate a link asserting the two describe one thing.

  `ProfileProject.projectRef` and `ProjectView.projectRef` become `sameAs` in the view types. Those only ever carried the peer link, which the AppView added in 0.12.45 and has not shipped to production, so nothing is reading them yet.

## 0.12.46

### Patch Changes

- b2b0f1c: Export the people-link types from the root barrel.

  `ActorCard`, `ProjectMemberCard`, `ProjectMemberView`, `ProjectRole`, and `PROJECT_ROLES` shipped in 0.12.45 defined but not re-exported. They appear in the signatures of exported interfaces -- `ProfileProject.members` is `ProjectMemberCard[]`, `ProjectView.members` is `ProjectMemberView[]` -- so a consumer could hold the values but never name the types.

  Nothing caught it because the barrel tests only covered fetchers and hooks. `src/index.test.ts` now asserts each of these is nameable.

## 0.12.45

### Patch Changes

- 4ae537b: Add `id.sifa.confirmation` support and project members.

  Naming another person on your own record is a claim, not a fact. `ConfirmationRecordSchema` and the `/api/confirmation` fetchers and hooks cover the other half of it: the named person affirms the claim from their own repo, and only then does the AppView attach their display name, avatar, and profile link.

  - `ConfirmationRecordSchema` + `CONFIRMATION_RELATIONS`. The subject strongRef carries no collection constraint, so one record type serves co-speaker credits, project membership, and later relations. `subjectName` snapshots what was confirmed, so a rename after the fact is detectable.
  - `fetchPendingConfirmations`, `createConfirmation`, `dismissConfirmation`, `revokeConfirmation`, and the matching `usePendingConfirmations` / `useCreateConfirmation` / `useDismissConfirmation` / `useRevokeConfirmation` hooks.
  - `ProfileProjectRecordSchema` and `ProjectWriteSchema` gain `members` (max 50) and `projectRef`.
  - `ActorCard` replaces the co-speaker card shape and carries `confirmed` / `confirmedStale`; `CoSpeaker` stays as a deprecated alias so existing call sites keep compiling.
  - `ProjectMemberCard`, `PROJECT_ROLES`, `ProjectRole`, `ProjectMemberView`, and `members` / `projectRef` on `ProfileProject` and `ProjectView`.

  Fixes two drifts against the lexicon: `name` on a project record was capped at 100 graphemes where the lexicon allows 256, so the SDK rejected records a conforming PDS had accepted; and `projectRef` was missing from the record schema entirely.

## 0.12.44

### Patch Changes

- e679f39: Support endorsing a skill the subject has not listed.

  `skill` is optional on the endorsement record and `skillUri` optional on
  `createEndorsement`: omitting it proposes a skill named by `skillName`. The
  confirmation record gains an optional `skill` ref to the record it became, and
  `confirmEndorsement` returns `skillUri` and `skillCreated`. `PendingEndorsement`
  gains `proposesNewSkill`, since accepting one adds a skill to the profile as
  well as publishing the endorsement.

## 0.12.43

### Patch Changes

- c6821b2: Reconcile the activity taxonomy with the apps Sifa actually scans.

  55 of the 79 collections sifa-api scans had no entry. `getActivityTier` defaults an unknown NSID to `filtered`, so those apps were classified as hidden while rendering normally in production, and anything generated from this file was missing most of what Sifa supports.

  Adds entries for all 55, backfills the `app` attribution on 15 older entries that lacked it, and adds tests asserting every entry has a tier and an owning app and uses only the three declared tiers.

## 0.12.42

### Patch Changes

- 8090b6f: Carry the skill record CID, and make it optional when endorsing.

  `ProfileSkill` gains an optional `cid`, and `EndorsementInput.skillCid` is now
  optional. Only the firehose carries a CID, so a skill added moments ago has
  none indexed; the AppView resolves it from the owner's PDS when omitted.

## 0.12.41

### Patch Changes

- 749e579: Add the optional `endorserHandle` to `PendingEndorsement`, matching the
  AppView. Absent when the endorser has no Sifa profile yet, since an endorsement
  can come from any AT Protocol app.

## 0.12.40

### Patch Changes

- 5ebe6f4: Make the endorsement CID optional, matching the AppView.

  `PendingEndorsement` gains an optional `cid`, and `confirmEndorsement` no
  longer requires `endorsementCid`. The AppView resolves the CID itself when the
  caller has none, reading the record from the endorser's PDS. An endorsement
  written by another AT Protocol app can be indexed without its CID ever reaching
  us, so callers must be able to confirm without one.

## 0.12.39

### Patch Changes

- e48eb7f: Add the endorsement inbox query layer, and fix two bugs it surfaced.

  New: `fetchPendingEndorsements` / `usePendingEndorsements` read endorsements
  awaiting the signed-in user's decision, `confirmEndorsement` /
  `useConfirmEndorsement` accept one, and `dismissEndorsement` /
  `useDismissEndorsement` clear it from the inbox without publishing a rejection.

  Fixed: `createEndorsement` posted to `/api/endorsements`, which does not exist
  on the AppView, and omitted the `subjectDid`, `skillCid` and `skillName` fields
  the real endpoint requires. It could never have succeeded; nothing consumed it
  yet. Its test asserted the wrong URL, which is why the mismatch survived.

  Fixed: `apiFetch` called `res.json()` on every successful response, so a 204
  threw and `apiWrite` reported `success: false`. Roadmap unvote and remove
  reaction both return 204 and were silently reporting failure on success.

## 0.12.38

### Patch Changes

- 64e9b22: Fix `ProfilePositionRecordSchema.skills` rejecting valid records. The lexicon
  defines `id.sifa.profile.position#skills` as an array of `id.sifa.defs#skillRef`
  (AT-URI only, no CID), but the schema validated entries against
  `strongRefSchema`, which requires a CID. Records written by the SDK's own write
  path (`PositionWriteSchema`, which correctly emits `{ uri }`) failed to parse.

  Adds a `skillRefSchema` export mirroring `id.sifa.defs#skillRef`, and makes the
  position record schema pass through unknown lexicon fields so `isPrimary` (and
  any future additive lexicon field) is no longer silently stripped on parse.

  Reported by [@bljohnson.dev](https://bsky.app/profile/bljohnson.dev).

## 0.12.37

### Patch Changes

- 62d549d: Add the three-way account facet mode: person, company, or both.

  - `Profile.renderPreference` -- the Sifa-local override the api already returns but the type omitted.
  - `resolveAccountFacetMode(profile)` -- resolves the settings switch's three-way answer from its two storage layers (local override, portable PDS declaration).
  - `rendersCompanyProfile(org, renderPreference)` -- the mirror of `rendersPersonalProfile`; an explicit person choice now suppresses the `/c/` page instead of only suppressing recognition.
  - `rendersPersonalProfile` takes an optional `renderPreference`, so a person choice renders `/p/` even for an account holding an org record.

## 0.12.36

### Patch Changes

- 7aee75f: Accept `personalProfileVisible` on the org claim and org profile update request bodies, so a client can actually set the flag added in 0.12.35.
- aac8a05: Add `groupSkillsForDisplay`, which returns a category's sub-groups plus whether labels carry information (withheld below two distinct sub-categories). `ungroupedFirst` hoists the unlabelled bucket for linear documents, where trailing it would read as belonging to the sub-heading above. Shared so the profile, print, markdown and docx surfaces group identically.

## 0.12.35

### Patch Changes

- e984f2c: Support the freelancer dual identity: one account with both a person facet and a company facet.

  Adds `personalProfileVisible` to the org profile record schema, the org profile write schema, and `OrgFloorVerdict`, plus two pure predicates in `logic/org-floor`:

  - `hasPersonalProfileContent(profile)` -- does this account have a CV worth keeping? Decides the claim-flow default.
  - `rendersPersonalProfile(org)` -- should `/p/` render instead of redirecting to `/c/`?

  Absent or false keeps today's exclusive behaviour, so nothing changes for existing accounts.

## 0.12.34

### Patch Changes

- ec66f44: Add `website` and `websiteTier` to `EntitySelectResponse`. The AppView now returns the entity's trust-gated website alongside the display `domain`: it is derived from the highest-trust non-crawled domain, so clients can prefill it into a record field where the linked entity is the subject of that field. Both default to `null`, so an older AppView response still parses.

## 0.12.33

### Patch Changes

- 3a2e9c1: Add `updateSkillSubCategories` and `useUpdateSkillSubCategories` for setting or clearing the sub-category on many skills in one request. Replaces a per-skill PUT fan-out that tripped the AppView's per-IP rate limit on sizeable profiles. An empty label clears the field; the result reports `updated`, `unchanged` and `skipped`.

## 0.12.32

### Patch Changes

- 202b010: Add `fetchWipePreview` and `useWipePreview`, which report the id.sifa.\* collections the current OAuth grant cannot delete. Delete-account UIs read this before the destructive step, since deleting an account destroys the session and a missing scope cannot be granted afterwards. A failed request throws rather than resolving to an empty gap list, so a caller never promises a clean wipe on the strength of a request that never arrived.

## 0.12.31

### Patch Changes

- bbf61e3: Add `ROADMAP_ITEM_META`: canonical description + tracking-issue metadata for the votable roadmap items, plus `roadmapIssueUrl`. Shared source of truth for the /roadmap page and the userinput.app discussion bodies.

## 0.12.30

### Patch Changes

- 654d66e: Add optional freeform `subCategory` to the skill read and write schemas, the `ProfileSkill` and `SkillView` types, and a `groupSkillsBySubCategory` helper. Renderers can now present skills in the user's own groups (Frontend, Backend, and so on) nested under the broad `category`.

## 0.12.29

### Patch Changes

- 5dc3d9a: Fix roadmap vote casting: `castRoadmapVote` sent a `Content-Type: application/json` header with no request body, which the API rejected with a 400 before recording the vote. The bodyless POST no longer declares a JSON content-type.

## 0.12.28

### Patch Changes

- e8cbbf0: Add `fetchMyGithubPullRequests` fetcher and `useMyGithubPullRequests` hook (under the `/query` subpath) for listing the authenticated viewer's own ingested merged GitHub PRs. Backs the sifa-web GitHub importer.

## 0.12.27

### Patch Changes

- da4b980: Add atmoBB to the app category map and card-URL resolver. Forum threads and replies (`app.atmobb.discussion.*`) now resolve to their atmobb.app viewer pages (`/t/{did}/{rkey}`), with replies linking to their parent thread.

## 0.12.26

### Patch Changes

- ef2d820: Render Bluesky image and GIF/link embeds in the activity-stream view-model.

  `toStreamCardVM` now reads the AppView-hydrated `#view` embed shape that the
  activity feed actually carries: `app.bsky.embed.images#view` items become
  resolved-URL media (preferring the feed-sized `thumb`), `external#view` embeds
  carry their resolved `thumb`, and `recordWithMedia#view` is unwrapped alongside
  the raw variant. Previously only the raw blob-ref shape was handled, so
  hydrated image posts produced no media and external/GIF embeds rendered as a
  bare link with no poster on `page.sifa.id/{handle}/now`.

## 0.12.25

### Patch Changes

- 218b126: Add Guestbook (dev.baileytownsend.guestbook) to the app category map and collection-to-app mapping. Entries render non-clickable (self-hosted widget, no public per-record viewer).

## 0.12.24

### Patch Changes

- 3bcb71c: Add the `<sifa-badge>` web component under a new `@singi-labs/sifa-sdk/badge` subpath. Drop it into any page (`<script type="module" src="https://esm.sh/@singi-labs/sifa-sdk/badge">` then `<sifa-badge handle="gui.do">`) or `import '@singi-labs/sifa-sdk/badge'` in a bundler to register it. It renders a person's name, current role and employer, and top skills from the public `id.sifa.getProfileView` query, no auth or key required.

## 0.12.23

### Patch Changes

- 66c1e99: Point community-calendar event and RSVP card links at atmo.rsvp instead of the retired smokesignal.events. atmo.rsvp resolves any `community.lexicon.calendar` event by did+rkey, so the permalinks transfer 1:1 (`/p/{did}/e/{rkey}`).

## 0.12.22

### Patch Changes

- 76aca17: Add `summarizeProfileView` and `fetchProfileSummary` for compact profile summaries. Third-party surfaces (badges, maintainer cards, bylines) can now get identity, headline, current role/employer, and top skills without handling the full `getProfileView` payload. `summarizeProfileView` is a pure transform; `fetchProfileSummary` fetches and reduces in one call.

## 0.12.21

### Patch Changes

- 39d27e7: Add three optional fields to the org profile schemas and view type: `addresses` (array of `community.lexicon.location.address` shapes, max 10), `companySize` (open string range, declared not calculated), and `links` (array of `name`/`url` items, max 10). Mirrors the additive `id.sifa.org.profile` lexicon change for the org page data model.

## 0.12.20

### Patch Changes

- 527db0a: Add an optional `author` identity (`did`/`handle`/`displayName`/`avatar`) to `StreamCardVM`, populated by `toStreamCardVM` from new `ActivityItem.authorDisplayName`/`authorAvatar` inputs (plus the existing `authorHandle` and the DID parsed from the record uri). Nested subject cards (quoted / reposted / replied-to posts) now carry the original author's identity so renderers can show whose post it is. Exposes `StreamAuthor` and `streamAuthorSchema`.

## 0.12.19

### Patch Changes

- 30e2cdd: Make ingested Fediverse posts (`fediverse.post`) render as a clickable card. Its permalink now becomes the card `sourceUrl` instead of an `externalLink`, so the whole card links to the post and the raw URL is no longer shown as text.

## 0.12.18

### Patch Changes

- ab68614: Read `excerpt` as a generic stream-card text field, so external-feed items (Fediverse `fediverse.post`, RSS) show their post text on the activity stream instead of falling back to a bare link.

## 0.12.17

### Patch Changes

- cbe3d75: Add the `recognized` signal to `OrgFloorVerdict` (#160 auto-recognize): a new `RecognizedEntity` type plus `recognized: boolean` and `recognizedEntity?` on the verdict. `recognized` is true when the handle's registrable domain resolves to a known company entity in Sifa's DB, independent of whether an org record exists, so a recognized-but-unclaimed company can be treated as a company before it claims.

## 0.12.16

### Patch Changes

- 60b9693: Normalize Fediverse platform synonyms (`activitypub`, `mastodon`) to the canonical `fediverse` code in `normalizePlatformId`, so keytrace-verified and third-party-written accounts are recognized instead of falling through as unknown platforms.

## 0.12.15

### Patch Changes

- 2b9a712: Add an optional `sourceUrl` to `StreamCardVM` so consumers can link each activity card to the record on its source app. `toStreamCardVM` computes it via the shared `resolveCardUrl`, keeping the transform pure; the field is absent when no linkable http(s) URL is available. The input `ActivityItem` gains an optional `authorHandle` the AppView injects (the snapshot is per-author) so handle-keyed apps (Bluesky, Popfeed, Tangled, ...) resolve their `sourceUrl`.

## 0.12.14

### Patch Changes

- 782b573: Cleaner activity-stream titles. Post-type verbs drop the redundant app name (the source already shows it), so `title` reads "Posted" / "Reposted" instead of "Posted on Bluesky network". Adds a `reviewed` verb (maps `social.popfeed.feed.review` and `buzz.bookhive.book`) so reviews read "Reviewed on {app}" instead of the generic "Created a record on {app}", and the generic fallback now reads "Shared on {app}".

## 0.12.13

### Patch Changes

- ecdd380: resolveEmbed gains an `oembed` result kind for SlideShare and SpeakerDeck public deck URLs (whose iframe src needs a server-side oEmbed lookup), instead of falling back to a plain link. Adds `youtubeVideoId` and `youtubeThumbnailUrl` helpers for deriving a video's poster.

## 0.12.12

### Patch Changes

- 6b9107c: Add talk-page enrichment support: coverImage blob on the presentation record, structured community.lexicon.location.address on presentation deliveries, coverImageUrl + flat delivery location fields on the presentation views, and new resolveEmbed and talk-slug (slugifyTitle/buildTalkSlug/parseTalkRkey) formatters.

## 0.12.11

### Patch Changes

- a66ddc4: Extend `toStreamCardVM`'s generic fallback to extract real content. Collections without a typed body variant (Margin, Tangled, KipClip, Grain, asq questions, Semble, Passports fifty-states, Streamplace, and unknown/future apps) now populate `body.text`, `media` (blob refs), `externalLink`, and a reply/quote `subject` from common record shapes, instead of an empty `{ kind: 'generic' }` body. Adds optional `richSegments` (facet-derived spans) and `tags` to the text body variant and `tags` to the media/link/generic variants, with a new `StreamRichSegment` type and `streamRichSegmentSchema`.

## 0.12.10

### Patch Changes

- 57049f6: Add nine app-specific `StreamCardBody` variants to the activity-stream view-model (`github-pr`, `book`, `media-review`, `event-rsvp`, `verification`, `membership`, `location`, `travel`, `standard-site`) and enrich `toStreamCardVM` to populate each from its collection's raw record. Also widens `subject` population: `at.youandme.connection` yields a `person` subject and `fyi.asq.answer` a `record` subject. The transform stays pure — media rides as blob refs, colors as validated RGB, and no URLs are built.

## 0.12.9

### Patch Changes

- e1866a4: Add the shared activity-stream view-model (M1): `StreamCardVM` + Zod schema, a `StreamVerb` layer with a `verbForCollection` accessor over a versioned `verbs.json`, and the pure `toStreamCardVM` / `toStreamCardVMs` transforms. Reference implementations cover the generic case, Bluesky posts (text, image blob refs, external embeds), and reposts (subject normalized recursively). Media carries raw blob refs so each surface builds its own URL; per-item RGB `theme` and a `post | person | record` subject union are part of the base contract.

## 0.12.8

### Patch Changes

- ea5b39c: Fix: `linkSkillToPosition` and `unlinkSkillFromPosition` now carry `employmentType`, `workplaceType`, and `entityRef` through the position PUT body. Previously these were omitted, so the AppView merge cleared them from the position record on every skill link or unlink.

## 0.12.7

### Patch Changes

- 435cac0: Correct `ProfileView` field types to match the AppView output: `preferredWorkplace` is `string[]` (not `string`), `availableFromUtc`/`availableToUtc` are `number` (not `string`), and `pdsProvider` is a `PdsProviderInfo` object (not `string`).

## 0.12.6

### Patch Changes

- 09ca211: Surface which PDS collections survived a reset or account deletion.

  sifa-api now wipes each `id.sifa.*` collection independently and reports the
  result, so a delete can partly succeed. `success: true` means the account
  action completed, not that the PDS is clean. `resetProfile` and `deleteAccount`
  now return `pds: { deleted, remaining, unknown }`, and the hooks are typed to
  match. Treat a non-empty `remaining` as "not deleted": without it a UI can only
  see `success` and would tell someone their data is gone while it is still on
  their data server. `unknown` marks the case where the server could not
  enumerate the repo, which is otherwise indistinguishable from "nothing to
  delete".

## 0.12.5

### Patch Changes

- 06aa761: Add `fetchGetProfileView` fetcher, `useGetProfileView` hook, and `ProfileView` types for the new `id.sifa.getProfileView` XRPC query. Reads the aggregated public profile view (positions, education, skills, endorsements, and more) that a Sifa AppView serves as a standard lexicon method. Returns `null` when the actor has no profile (`ProfileNotFound`).

## 0.12.4

### Patch Changes

- a0f5f15: Add the organization-trust SDK layer (#160): `id.sifa.org.profile` and `id.sifa.org.employmentAttestation` record schemas, the exact org claim/settings request schemas under `/schemas/write`, the pure `qualifiesAsOrg` rendering-floor predicate and `isCompanyPageIndexable` firmographic predicate under `/logic`, and the org query layer (`useOrgProfile`, `useOrgClaim`, `useUpdateOrgProfile`, org domain-challenge and notification-email hooks) under `/query`.

## 0.12.3

### Patch Changes

- c7981e9: Bring `/schemas/write` into full parity with sifa-api's current `src/routes/schemas.ts` before sifa-api adoption. Extends the subpath shipped in the previous patch with:

  ## Added shared helpers (`shared.ts`)

  - `httpUrlOrNull(input)` -- pure sanitization primitive, returns the string when it's an http(s) URL, else `null`. Blocks `javascript:`, `data:`, etc.
  - `isValidDateOnly(input)` -- strict `YYYY-MM-DD` validator, rejects impossible dates (e.g. `2024-02-30`) via round-trip through `Date`.
  - `entityRefSchema` -- shared portable-org-identifier field (Wikidata / ROR / LEI / sifa.id URI, http(s) enforced, max 2048).
  - `artifactLinkSchema` -- proof link (`id.sifa.defs#artifactLink`).
  - `externalRecordRefSchema` -- record reference (`id.sifa.defs#externalRecordRef`, at-uri + optional CID).
  - `presentationLinkSchema` -- link attached to a presentation record.

  ## Added `entityRef` to existing schemas

  `PositionWriteSchema`, `EducationWriteSchema`, `CertificationWriteSchema`, `VolunteeringWriteSchema`, `CourseWriteSchema`, `HonorWriteSchema` all now expose an optional `entityRef` field. Consumers that don't send `entityRef` behave identically.

  ## Extended existing schemas

  - `PublicationWriteSchema` gains `subtitle` (`z.string().max(2000).nullable().optional()`).
  - `CourseWriteSchema` gains `credential` (at-uri reference to a linked `id.sifa.profile.certification` record) and `completedAt` (RFC 3339 datetime).

  ## New schemas

  - `InvolvementWriteSchema` -- `id.sifa.profile.involvement`. Contribution to an upstream project / community.
  - `PresentationWriteSchema` -- `id.sifa.profile.presentation`. A talk the user can give.
  - `PresentationDeliveryWriteSchema` -- `id.sifa.profile.presentationDelivery`. A specific delivery of a presentation.
  - `OrgProfileWriteSchema` -- Sifa-managed org identity.
  - `OrgEmploymentAttestationWriteSchema` -- org-signed statement that a Sifa user held a specific position.

  ## Tests

  Extended `write.test.ts` from 19 -> 38 tests covering the new fields, new schemas, and the two sanitization primitives.

  ## Versioning

  Patch bump. Purely additive: adds fields (all optional) and new exports; no existing exported signatures change.

  ## Next step

  sifa-api adoption PR: replace `src/routes/schemas.ts` local definitions with imports from `@singi-labs/sifa-sdk/schemas/write`. sifa-api's `sanitize.ts` will then re-export `httpUrlOrNull` / `isValidDateOnly` from the SDK too, so any other consumer inside sifa-api keeps working.

## 0.12.2

### Patch Changes

- 6ba54dd: Add `@singi-labs/sifa-sdk/schemas/write` -- Zod schemas mirroring the input contracts of sifa-api's write endpoints. First step of Phase 4B "plumb first" (workspace #179): give client and server a single source of truth so form-side `.safeParse(...)` promises match server behavior.

  ## What's exported

  ```ts
  import {
    PositionWriteSchema,
    EducationWriteSchema,
    SkillWriteSchema,
    CertificationWriteSchema,
    ProjectWriteSchema,
    VolunteeringWriteSchema,
    PublicationWriteSchema,
    CourseWriteSchema,
    HonorWriteSchema,
    LanguageWriteSchema,
    ProfileLocationWriteSchema,
    ExternalAccountWriteSchema,
    ProfileSelfWriteSchema,
    // Shared helpers
    writeLocationSchema,
    skillRefSchema,
    normalizeUrl,
    optionalUrl,
    VALID_PLATFORMS,
    type ValidPlatform,
    // Inferred input types (`PositionWriteInput`, etc.)
  } from '@singi-labs/sifa-sdk/schemas/write';
  ```

  ## Why these are separate from `/schemas`

  - `/schemas` (lexicon record schemas) describes the PDS record shape (wire format). Uses `.optional()`, mirrors lexicon constraints (grapheme caps, etc).
  - `/schemas/write` describes what sifa-api HTTP endpoints accept. Uses `.nullable()` extensively so API echoes carrying explicit `null` round-trip cleanly. Length caps in **bytes**, not graphemes, matching what the API actually enforces.

  Client-side form validation uses `/schemas/write` -- "passes locally" then matches "server accepts." Wire-shape assertions still use `/schemas`.

  ## Intentional behavior differences from sifa-api's current `schemas.ts`

  The rest is verbatim, with **one exception**:

  - `PositionWriteSchema.company` is `.nullable().optional()` here; sifa-api currently enforces `z.string().min(1).max(256)` (required). This unblocks the freelancer / independent-employment flow (matches SDK lexicon schema behavior since #184). The sifa-api adoption PR that consumes this schema will therefore be a behavior change -- previously-rejected empty-company writes will succeed.

  Awards (`HonorWriteSchema`) and Courses (`CourseWriteSchema`) already have no company field; issuer/institution stay optional.

  ## Known drift (not addressed here)

  `VALID_PLATFORMS` in this module differs from `PLATFORM_LABELS` in `/taxonomy`. `VALID_PLATFORMS` matches sifa-api's `POST /external-accounts` allow-list verbatim (includes `'other'`, omits `bluesky`/`tangled`/`dns`); `PLATFORM_LABELS` is the display taxonomy. Reconciling them is a separate follow-up.

  ## Versioning

  Patch bump. Purely additive -- no changes to existing subpaths.

  ## Follow-ups

  - **sifa-api PR** -- delete local schema definitions in `src/routes/schemas.ts`, import from `@singi-labs/sifa-sdk/schemas/write`. Behavior change: `company` becomes optional on position writes.
  - **sifa-web PR** -- rewire `position-edit-dialog.tsx` pilot to use `PositionWriteSchema` instead of `.pick(...)` from the lexicon record schema. Fixes the false-positive/false-negative divergence documented in the Phase 4B decision context.
  - **sweep PR(s)** -- workspace #179, per-dialog conversion using the same pattern.

## 0.12.1

### Patch Changes

- ab3aa8b: Add the shared profile section model (`src/profile/`): section list + order (`ALL_SECTIONS`, `SECTION_GROUPS`, `SECTION_LABELS`), visibility predicates (`isSectionPopulated`, `getVisibleSectionIds`, `filterHidden`, `visibleItems`), per-section sorts (`sortPositions`, `sortEducation`, `sortProjects`, `sortPublications`, `sortCertifications`, `sortHonors`, `sortLanguages`, `sortByActiveDateRange`, `sortLanguagesByProficiency`, `hoistPrimary`), and involvement grouping (`groupInvolvementByHeading`, `INVOLVEMENT_HEADING_ORDER`). Adds timeline date formatters (`formatTimelineDate`, `formatDateRange`) under `format`. Moved out of sifa-web so every profile surface (HTML page, Markdown/DOCX/print exports, and the personal-site renderer) renders sections from one source of truth.

## 0.12.0

### Minor Changes

- 4709328: Add the verification-providers registry: `VERIFICATION_PROVIDERS`, `resolveVerifierProvider` (firehose issuer gate), `primaryVerification` (single-badge selection), plus `getVerificationProvider`/`isKnownVerificationProvider` and the `VerificationProvider`/`AccountVerification` types. Recognizes Bluesky (API-sourced) and mu/Eurosky (firehose-sourced, gated on a maintained verifier DID list) as trust roots for `app.bsky.graph.verification` records.

## 0.11.32

### Patch Changes

- 4b426aa: Harden the freeform profile date fields. The previous release relaxed them to bare `z.string()`, which accepted any string (including non-dates) for a date field. Route all nine through the shared `partialDateSchema` instead, a validated freeform date that accepts `YYYY`, `YYYY-MM`, `YYYY-MM-DD`, or a full datetime and rejects a non-date like `"banana"`. Covers `position.startedAt`/`endedAt`, `project.startedAt`/`endedAt`, `education.startedAt`/`endedAt`, `volunteering.startedAt`/`endedAt`, `certification.issuedAt`/`expiresAt`, `course.completedAt`, `honor.awardedAt`, `publication.publishedAt`, and `involvement.startedAt`/`endedAt` (already on it, now sharing the exported primitive). Each field keeps its optionality (`position.startedAt` stays required). Record-metadata `createdAt` stays a strict datetime.

## 0.11.31

### Patch Changes

- 326dab5: Add `authority` as the canonical issuing-organization field on the `ProfileCertification` view type (#249). The write contract already names this field `authority` everywhere; the read view now surfaces it too. The legacy `issuingOrg` alias stays assignable but is now optional and deprecated, and will be removed once consumers read `authority`.
- bf4abc9: Relax the user-facing profile date fields to freeform strings so a bare `YYYY-MM` is accepted, matching the lexicons (sifa-lexicons#256). `position.startedAt`/`endedAt`, `project.startedAt`/`endedAt`, `education.startedAt`/`endedAt`, `volunteering.startedAt`/`endedAt`, `certification.issuedAt`/`expiresAt`, `course.completedAt`, `honor.awardedAt`, and `publication.publishedAt` no longer require a strict RFC 3339 datetime. Each field keeps its existing optionality (`position.startedAt` stays required). `involvement` already used a freeform partial-date schema and is unchanged. Record-metadata `createdAt` stays a strict datetime.

## 0.11.30

### Patch Changes

- 9fe4393: Restrict `normalizeLegalForm` to the trailing designator token only. A leading designator token is almost always part of the brand ("INC Research", "AG Innovations") rather than a legal form, so recasing it would corrupt the name. Trailing-only removes that class of false positive.

## 0.11.29

### Patch Changes

- 34928b1: Fix `normalizeLegalForm` crashing on a token that matches an `Object.prototype` member (for example a company name ending in "Constructor", or "**proto**"). The designator lookup now checks own properties, so such tokens are correctly treated as non-designators and returned unchanged.

## 0.11.28

### Patch Changes

- 04f28aa: Add an optional `completedAt` date to Courses (`id.sifa.profile.course`, lexicons 0.9.2). The `ProfileCourseRecordSchema` validates `completedAt` as an optional RFC 3339 datetime, and the `ProfileCourse` read type gains `completedAt`.
- c524853: Add `entityName` to the education, certification, volunteering, honor, and course profile read types, matching positions and involvement. The AppView resolves the durably-linked organization's current canonical name at read time, so a name correction reaches every linked profile without a PDS write.

## 0.11.27

### Patch Changes

- ab34220: Add `normalizeLegalForm`, a pure normalizer that corrects the letter-case of a legal-form designator (GmbH, LLC, N.V., B.V., S.A., ...) at the leading or trailing whole-word token of a company name. It preserves the input's dot and spacing style, touches only the designator token (never the company name), is scoped to ASCII-Latin per decision D8, and is idempotent.

## 0.11.26

### Patch Changes

- 18f6bc5: Add `entityRef`, `location`, and `skills` to `id.sifa.profile.involvement` (matching `position`). The write schema validates an http(s) `entityRef`, an optional `location`, and up to 50 skill refs; the `ProfileInvolvement` read type gains `entityRef`, the AppView-resolved `entityName`, `location`, `skills`, and `linkedSkills`.

## 0.11.25

### Patch Changes

- 2ee9ab2: Re-export the involvement symbols from the package's main entry. `ProfileInvolvement` / `ProfileInvolvementLink`, the `involvementKind` and `artifactLink.kind` taxonomies (`getInvolvementKindHeading`, `INVOLVEMENT_KIND_OPTIONS`, `getArtifactLinkKindLabel`, …), and `ProfileInvolvementRecordSchema` / `ArtifactLinkSchema` / `PROFILE_INVOLVEMENT_NSID` reached the `/schemas` and `/query` subpaths but not the curated main index, so importing them from `@singi-labs/sifa-sdk` failed. They are now on the main entry alongside the other profile sections.

## 0.11.24

### Patch Changes

- 059dc3f: Add the domain grow-on-demand client: `resolveEntityDomain` / `mintEntityDomain` fetchers, the `useResolveEntityDomain` / `useMintEntityDomain` hooks, their request/response schemas, and a `looksLikeDomain` predicate so a typeahead can fire the domain lookup on a domain-shaped local miss.

  Also declare `entityRef` on the `ProfileEducation`, `ProfileCertification`, `ProfileCourse`, `ProfileHonor`, and `ProfileVolunteering` view interfaces (mirroring `ProfilePosition`), so consumers can render the linked-organization state the AppView already returns for those sections.

## 0.11.23

### Patch Changes

- 4e16361: Add `id.sifa.profile.involvement` support: `ProfileInvolvementRecordSchema` and `ArtifactLinkSchema` (both `.passthrough()` for co-writer forward-compat), the `involvementKind` and `artifactLink.kind` taxonomies (with a kind-to-heading map), the `ProfileInvolvement` / `ProfileInvolvementLink` read types with the rung-2 verification signal, and `involvement` on `Profile`. Records are written through the existing generic record hooks (`useCreateRecord` / `useUpdateRecord` / `useDeleteRecord`) with `PROFILE_INVOLVEMENT_NSID`, and read back on the aggregate profile query.

## 0.11.22

### Patch Changes

- 208525c: Add optional `entityRef` to the education, volunteering, certification, course, and honor record schemas, mirroring the field on `ProfilePosition`. It carries a portable, app-neutral organization identifier (Wikidata/ROR/LEI URI), constrained to http(s), for durable org linking across the profile (#241).

## 0.11.21

### Patch Changes

- 957203b: Remove "Volunteer" from the employment-type dropdown (`EMPLOYMENT_TYPE_GROUPS`). Volunteering is a distinct thing rather than a kind of employment, so it belongs in the dedicated `id.sifa.profile.volunteering` section, not on the employment-type axis. The `id.sifa.defs#volunteer` token stays in `EMPLOYMENT_TYPE_LABELS` so any existing positions carrying it still render a human label instead of the raw NSID.
- ea52904: Add `entityName` to `ProfilePosition`: the resolved current canonical name of a durably-linked company, so consumers can render it over the stored `company` label for linked positions (#240).

## 0.11.20

### Patch Changes

- e68c8d8: Scope `formatCompanyName` to ASCII-Latin case-bearing strings: any name containing a non-ASCII letter (accented Latin, Cyrillic, Greek, CJK, Turkish dotted/dotless i, etc) is now returned unchanged instead of being title-cased with locale-unsafe casing. Add `normalizeCompanyKey`, a pure NFC-normalize + case-fold + diacritic-stripping helper for building a stable company dedup/prefix key.

## 0.11.19

### Patch Changes

- a2b1b04: Add `classifyEntityRef` / `isLinked` anchor-quality predicates for a position's entityRef pointer (registry / sifa / unlinked), so surfaces tier the company-link indicator consistently (#159).

## 0.11.18

### Patch Changes

- 7c4a42d: Add `formatCompanyName`: best-effort title-case for company display names. PDL-sourced names are stored all-lowercase ("spryker"); this capitalizes them for display while leaving already-cased names (ROR/Wikidata) untouched.

## 0.11.17

### Patch Changes

- 013d9cb: Add an optional `subtitle` to the publication record schema (`ProfilePublicationRecordSchema`) and the `ProfilePublication` response type. Sources such as Crossref and ORCID store a publication's subtitle separately from its main title; carrying it lets multi-part paper series (which share one title) render as distinct entries.

## 0.11.16

### Patch Changes

- 4f7ff13: Make `ProfilePosition.company` optional in the type, aligning it with the record schema (`ProfilePositionRecordSchema.company` is already `.optional()`) and the lexicon. Lets consumers represent self-employed / freelance / independent positions that omit a company name.

## 0.11.15

### Patch Changes

- 2270479: Add the optional `entityRef` field to `ProfilePositionRecordSchema` and the `ProfilePosition` type (#159) — the portable Wikidata/ROR/LEI URI written when a user picks an organization from the resolver typeahead, constrained to http(s). Lets sifa-web read and write the field type-safely through the existing position fetchers.

## 0.11.14

### Patch Changes

- a1c9507: Add the organization entity-resolution layer for #159: Zod schemas for the search / select / import-search payloads (`schemas/entity`), the pseudo-employer matcher and disambiguation-display helpers (`logic`), and the query layer — `fetchEntitySearch` / `selectEntity` / `importSearchEntities` fetchers plus the debounced `useEntitySearch` hook and `useSelectEntity` / `useImportSearchEntities` mutations (`query`).

## 0.11.13

### Patch Changes

- a1c1ed1: Talks & sessions CSV import: `normalizePresentationRole` now drops an unrecognized role instead of storing it raw, and maps free-text or compound roles (e.g. "Event host/moderator", "Organizer & co-host/moderator") to the nearest known token by keyword. An organizer-only value has no speaking token and is dropped. This keeps a fixed role dropdown from having to render arbitrary strings, matching `normalizePresentationMode`'s drop-unknown behavior.

## 0.11.12

### Patch Changes

- 02e1b6e: Add co-speaker support to presentation deliveries: a `coSpeakers` field (DIDs) on the delivery write schema, a hydrated `CoSpeaker` view-model on `ProfilePresentationDelivery`, and `fetchResolveActor` to resolve any atproto handle (or DID) to a profile card for the co-speaker picker.

## 0.11.11

### Patch Changes

- 8f1ddd4: Add `resolveCardHealth`, which returns both the card's clickable URL and a health-check `strategy` (`record` | `url` | `none`). First-party permalinks that render the record itself (Bluesky posts, tangled repos, smokesignal/atmo events, whitewind, frontpage, leaflet, spark, anisota, grain, pastesphere, kich/recipe.exchange) report `record`, so the sifa-api link-health scanner can verify them by record existence on the PDS instead of an HTTP probe of the rendering app — which false-positives permalinks whose app answers HEAD with 404/405. Foreign/derived targets (bookmarks, external publishers, other records' pages, profile pages) report `url`. `resolveCardUrl` is unchanged and now delegates to `resolveCardHealth(item).url`.

## 0.11.10

### Patch Changes

- 5f66b6d: Add recipe.exchange (`exchange.recipe.recipe`) to the app category map and URL patterns. Recipes link to the recipe.exchange viewer by rkey; the profile fallback points at the per-handle author page.

## 0.11.9

### Patch Changes

- 923e811: Add Kich (recipes), Margin notes, and Aether Docs (slide decks) to the app taxonomy and URL patterns.

  - New `Recipes` and `Slides` app categories.
  - `kich` → `Recipes` with a per-recipe URL pattern (`kich.io/recipes/{rkey}`); the card links to the Kich recipe page rather than the imported source in `record.url`.
  - `aetherdocs` → `Slides`, falling back to the author's Aether OS space (no public per-record viewer).
  - `resolveCardUrl` now resolves `at.margin.note` to its annotated source (`target.source`), matching the existing `at.margin.annotation` behaviour.

## 0.11.8

### Patch Changes

- 6beb582: Add 15 apps to the category map and collection-to-app routing (mcp, userinput,
  minomobi, voxport, badges, atvouch, watsm, plonk, alternativeproto, papili, vit,
  lifepo, streamthought, waow, lichen) so their collections render as named pills
  with category icons instead of raw NSIDs.

## 0.11.7

### Patch Changes

- faba377: Add ATCR (io.atcr) to the app category map and URL patterns. Published
  container repositories (io.atcr.repo.page) resolve to https://atcr.io/r/{handle}/{rkey}.

## 0.11.6

### Patch Changes

- f409a06: Add `summarizePresentationDeliveries`: rolls a talk's delivery history into a compact summary (times given, most recent year, keynote count, recent distinct venue sample), excluding cancelled occasions. Powers the collapsed Talks & sessions view on the profile.

## 0.11.5

### Patch Changes

- ee93ad2: Export `formatPresentationDuration` from the package root (it was built but missing from the barrel), and add CSV import parsers for the Talks & sessions feature: `parsePresentationDuration`, `durationFromMinutes`, `parseIntendedAudiences`, `stripHtmlToText`, `normalizePresentationRole`, `normalizePresentationMode`, and the row mappers `presentationCsvRowToRecord` / `presentationDeliveryCsvRowToRecord`.

## 0.11.4

### Patch Changes

- 4dbd5e9: Add `ProfilePresentation`, `ProfilePresentationDelivery`, and `PresentationLinkView` view-model types, and the `presentations` / `presentationDeliveries` fields on `Profile`, for the Talks & sessions profile section.

## 0.11.3

### Patch Changes

- 7d66262: Add `id.sifa.profile.presentation` and `id.sifa.profile.presentationDelivery` record schemas (the Talks & sessions content and occasion records), the `externalRecordRef` shared schema, presentation role / link-type / calendar-event taxonomy label maps, and a `formatPresentationDuration` helper.

## 0.11.2

### Patch Changes

- 8c03155: Add optional `credential` (at-uri) to `ProfileCourseRecordSchema` and `credentialRkey` to the `ProfileCourse` view type, so a course can reference the certification it earned. Mirrors `id.sifa.profile.course` lexicon 0.7.1.

## 0.11.1

### Patch Changes

- bb4a4e2: resolveCardUrl: link Tangled repos to their exact page when the record has no `name` field. Newer Tangled repos store the slug as the record rkey and omit `name`; for `sh.tangled.repo` the rkey is now used as the slug fallback, so the card links to `tangled.sh/{handle}/{slug}` instead of the profile page.

## 0.11.0

### Minor Changes

- e898b85: feat(query): surface scope-upgrade signal from `castRoadmapVote`

  Roadmap votes are now backed by `app.userinput.upvote` records written to the
  voter's PDS. `castRoadmapVote` (and `useCastRoadmapVote`) now return a
  discriminated-union result — `{ ok: true; data } | { ok: false; error }` —
  mirroring `createReaction`, so a first-time voter whose grant lacks the
  `app.userinput.upvote` collection surfaces as `scope_insufficient` with a
  `requiredScope`, letting the caller trigger an OAuth scope upgrade instead of
  showing an error. New exported types: `RoadmapVoteResult`, `RoadmapVoteError`, `CastRoadmapVoteResult`.

  Note: this changes the `castRoadmapVote` / `useCastRoadmapVote` return shape —
  check `result.ok` instead of `result.success`. `retractRoadmapVote` is
  unchanged. Pre-1.0, a breaking change ships as a `minor` bump (0.x has no
  major-for-breaking), which is why this is `minor` and not `major`.

## 0.10.18

### Patch Changes

- 7ebf296: Add `normalizePlatformId` to map lexicon platform tokens (`id.sifa.defs#platformLinkedin`) to short codes (`linkedin`); `getPlatformLabel` now normalizes first so token-form external accounts render the correct label.

## 0.10.17

### Patch Changes

- 62b0880: Add `revealMarqueDomain` / `unrevealMarqueDomain` fetchers and the `useRevealMarqueDomain` / `useUnrevealMarqueDomain` mutation hooks to the query layer, so sifa-web can toggle the public visibility of Marque-registered domains in the profile Links section.

## 0.10.16

### Patch Changes

- b61be95: Add `'marque'` to the `ExternalAccount.source` union so the profile Links section can surface domains registered through Marque (marque.at) as unverified, owner-controlled links.

## 0.10.15

### Patch Changes

- 843a547: Encode handle/DID path identifiers idempotently in the actor-scoped fetchers
  (`fetchProfile`, activity, follow, follow-extras, external-accounts,
  endorsement, discovery, stream, admin feature allowlists).

  A new `encodeIdentifier` helper decodes before encoding so an identifier that
  is already percent-encoded is not encoded twice. Next.js hands route params to
  RSC pages percent-encoded on a hard navigation (`did%3Aplc%3A...`) but decoded
  on client-side navigation, so the previous bare `encodeURIComponent` turned the
  former into `did%253Aplc%253A...`. The AppView then read that as a literal
  handle and returned 404, which broke DID-based profile links on direct visits
  while they worked when clicked within the app.

## 0.10.14

### Patch Changes

- 7667d52: Make `company` optional on `ProfilePositionRecordSchema` and add an `isCompanyRequired(employmentType)` predicate plus the `COMPANY_OPTIONAL_EMPLOYMENT_TYPES` set. Company is optional for the Independent employment-type group (contract, freelance, self-employed, independent work) and required otherwise — including when the type is unspecified. Mirrors sifa-lexicons making `company` optional on `id.sifa.profile.position`.

## 0.10.13

### Patch Changes

- 077add1: Add `Domains` app category (Globe icon) and map the `marque` app id to it, so Marque domain-registration activity is categorized instead of falling through as uncategorized.

## 0.10.12

### Patch Changes

- 3555783: Add `normalizeWorkplaceTypes` and `normalizeOpenTo` taxonomy helpers. Each resolves legacy tokens to their canonical value (`id.sifa.defs#remote` → `id.sifa.defs#remoteGlobal`, `id.sifa.defs#mentoring` → `id.sifa.defs#mentoringOthers`), dedups, and preserves first-seen order while passing unknown tokens through untouched. Lets editors map a legacy token onto a real option (migrating the record forward on save) and lets display collapse a record carrying both the legacy and canonical token into a single badge. Also exports `WORKPLACE_TYPE_LEGACY_ALIASES` and `OPEN_TO_LEGACY_VALUE_ALIASES`.

## 0.10.11

### Patch Changes

- 6cf5a29: Add atmo.rsvp (`quest.atmo.*`), Open Social (`community.opensocial.*`), and Kevara (`is.kevara.*`) to the app category map, URL patterns, and card-URL resolver. atmo.rsvp events link to `/p/{did}/e/{rkey}`; checkins resolve to their referenced event. Open Social memberships fall back to the app profile URL. Kevara is recognized (speaker-directory listings) but has no public web surface yet, so its cards render non-clickable.

## 0.10.10

### Patch Changes

- fccc1d2: Add Crate (`social.crate.*`) to the app taxonomy: category mapping (Articles), `social.crate.*` → `crate` collection resolution, and a `resolveCardUrl` rule that links `social.crate.content` cards to their `canonicalUrl` (notes render non-clickable, since Crate has no public per-record viewer).

## 0.10.9

### Patch Changes

- 96c3848: Re-export `OPEN_TO_TOKENS`, `OPEN_TO_TOKEN_TO_VALUE`, `OPEN_TO_VALUE_TO_TOKEN`, `openToTokenToValue`, `openToValueToToken`, and `OpenToGroup` from the root SDK barrel. Follow-up to 0.10.8 — these symbols landed in `./taxonomy` but the root barrel did not list them, so consumers importing from `@singi-labs/sifa-sdk` could not reach them.

## 0.10.8

### Patch Changes

- c32f409: Add `openTo` multi-value filter to `SearchFilters`, accepting short tokens (e.g. `"fullTime"`, `"mentor"`, `"collab"`) that the API expands server-side. Extend `OpenToOption` with `token` and `group` (`'work' | 'mentorship' | 'peer'`) so consumers can render grouped UI without duplicating the taxonomy. New helpers: `OPEN_TO_TOKENS`, `OPEN_TO_TOKEN_TO_VALUE`, `OPEN_TO_VALUE_TO_TOKEN`, `openToTokenToValue`, `openToValueToToken`. Adds optional `FilterOptions.openTo` facet shape for the matching `/api/search/filters` response.

## 0.10.7

### Patch Changes

- 90306d0: Add `Endorsements` app category (Phosphor icon `HandHeart`) and map the `atfund` app id to it. Enables sifa-api to register at.fund (`fund.at.graph.endorse`).

## 0.10.6

### Patch Changes

- d85dd05: Add Bluesky content-label preferences support. New fetchers
  `fetchBskyContentLabelPrefs` / `updateBskyContentLabelPrefs`, the
  `useBskyContentLabelPrefs` / `useUpdateBskyContentLabelPrefs` TanStack
  hooks, and the `shouldGateAdultMedia(labels, prefs, isAuthenticated)`
  helper that returns the final hide/show decision per post. Used by
  sifa-web to honor the viewer's existing Bluesky moderation settings on
  Sifa instead of always hiding adult media.

## 0.10.5

### Patch Changes

- 360ca29: Deep-link atstore reviews to the product page. `resolveCardUrl` now builds
  `https://atstore.fyi/products/{slug}` for `fyi.atstore.listing.review` items
  when `record.listingMeta.slug` is present (sifa-api enriches reviews by
  resolving the `subject` at-uri to the referenced `fyi.atstore.listing.detail`
  record). The previous `https://atstore.fyi/@{handle}` fallback resolved to a
  non-existent user profile page; it now falls back to the atstore.fyi root
  when no slug is available.

## 0.10.4

### Patch Changes

- 65e317c: Expose Bluesky content labels on activity items. Adds the optional
  `labels?: ActivityLabel[]` field to `ActivityItem`, the
  `ADULT_CONTENT_LABELS` constant (`porn`, `sexual`, `nudity`,
  `graphic-media`), and the `hasAdultContent(item)` predicate. Use these in
  clients to gate adult media without needing to know the Bluesky moderation
  label set yourself.

## 0.10.3

### Patch Changes

- dc48f06: Add publisher registry as the single source of truth for apps that publish through the shared `site.standard.*` namespace (Leaflet, Pckt, Offprint, WhiteWind, Unthread, Blento). Exposes `PUBLISHERS`, `Publisher`, `STANDARD_PUBLISHER_ID`, and helpers `getPublisherById`, `getPublisherByHost`, `getPublisherFromSiteUrl`. Additive only — no behaviour change for existing consumers.

## 0.10.2

### Patch Changes

- 5a9779d: Remove `picosky` from `APP_CATEGORY_MAP`. Picosky shows 0 records across all 1145 tracked Sifa users and `latest_record_at` is NULL — the app is effectively dead. The `Chat` category itself stays in `APP_CATEGORIES` so a future chat-style app can join cleanly.

## 0.10.1

### Patch Changes

- e5a6909: Fix `Pages` category icon: `BrowserSimple` doesn't exist in `@phosphor-icons/react`. Use `Browser` instead.

  Caught during the sifa-web rewrite (PR 2 of the category-taxonomy series).

## 0.10.0

### Minor Changes

- 0cad038: App-category taxonomy reconciliation with the live sifa-api registry.

  - Add **Music** category (`MusicNote` icon).
  - Rename `Questions` → `Q&A` to match sifa-api's existing category string.
  - Add the 4 apps Sifa onboarded in #137 (`spark`, `nooki`, `atstore`, `plyr`) to `APP_CATEGORY_MAP`.
  - Move `passports` from `Social` to `Places` — passports is a travel social network whose activity is fundamentally place-based.

  `APP_CATEGORY_MAP` now covers all 30 apps the API registry tracks plus the 4 web-only apps surfaced through sifa-web.

## 0.9.22

### Patch Changes

- 40a4326: Add app-category taxonomy and appId → category map.

  `APP_CATEGORIES` defines 17 internal categories (Articles, Chat, Code, Events, Links, Lists, Pages, Pastes, Photos, Places, Posts, Questions, Research, Reviews, Social, Verification, Video), each pinned to a Phosphor icon name. `APP_CATEGORY_MAP` assigns every tracked AT Protocol app to a category. `categoryForApp(appId)` resolves the category at runtime.

  This is the single source of truth that will replace the drifting maps currently scattered across `sifa-api`'s `atproto-app-registry.ts`, `sifa-web`'s `atproto-apps.ts`, and `sifa-web`'s `app-pill.tsx`. sifa-api migrates to consume this in a follow-up PR.

## 0.9.21

### Patch Changes

- ab284c7: Add per-app URL patterns + COLLECTION_TO_APP entries for Spark, Anisota, Nooki, atstore, and Plyr.fm — the apps onboarded during byarielm.fyi's Profile of the Day round. Spark and Anisota have rkey-based per-record URLs (verified live); Nooki, atstore, and Plyr.fm only ship profile fallbacks (SPA or slug-based routing).

## 0.9.20

### Patch Changes

- b0e71d8: Deprecate `FollowFeedItemSchema`, `SifaFeedItemSchema`, `AtmosphereFeedItemSchema`, `FollowFeedPageSchema`, `FetchFollowingFeedOptions`, `getFollowingFeed`, and `useFollowingFeed` (plus their inferred types). The `/api/following/feed` surface they consumed was reverted in sifa-api#674 after reconciliation against `decisions/activity-data-strategy.md` revealed the V5 feed conflicted with the live-PDS-read + Valkey-cache model and collapsed two distinct surfaces (Sifa Timeline + ATmosphere Stream) into one. Symbols remain exported to avoid a breaking change; scheduled for removal in the next major bump.
- 8d72625: Add SDK layer for the follow-graph follow-ups landing in `sifa-api#674`.

  Schemas: `FollowProfileSchema` + `FollowProfilePageSchema` (the
  `{ items, cursor }` page shape shared by mutuals + bluesky-suggestions),
  `FeatureAllowlistEntrySchema`, and the `FEATURE_FLAGS` const tuple.

  Fetchers (`/query/fetchers`): `getMutuals`, `getBlueskySuggestions`,
  `listFeatureAllowlist`, `addFeatureAllowlist`, `removeFeatureAllowlist`.

  Hooks (`/query/hooks`): `useMutuals` + `useBlueskySuggestions` (infinite
  queries), `useFeatureAllowlist` (read) + `useAddFeatureAllowlist` /
  `useRemoveFeatureAllowlist` (mutations with optimistic cache updates and
  rollback on failure).

  Query keys: `sifaQueryKeys.follow.mutuals(handle)`,
  `sifaQueryKeys.follow.blueskySuggestions()`,
  `sifaQueryKeys.admin.featureAllowlist(flag)`.

  Consumes the `sifa-api#674` contract; that API PR is still open at time of
  publish — SDK ships independently and `sifa-web` will swap to real endpoints
  once `api#674` lands.

- b12a498: Add follow + V5 feed query layer.

  Schemas: `makeGraphFollowRecordSchema(followerDid)` (self-follow refine),
  `note` field on `GraphFollowRecordSchema`, `FollowFeedItemSchema`
  (discriminated union of `SifaFeedItemSchema` + `AtmosphereFeedItemSchema`),
  `FollowFeedPageSchema`, plus `encodeFeedCursor` / `decodeFeedCursor`
  helpers for the composite `(indexedAt, source, id)` cursor.

  Fetchers (`/query/fetchers`): `followUser`, `unfollowUser`, `getFollowers`,
  `getFollowing`, `getFollowingFeed`. The legacy `fetchFollowing` stays for
  back-compat.

  Hooks (new `/query/hooks` subpath): `useFollow`, `useUnfollow` (mutations
  with cache-invalidation rollback), `useFollowers`, `useFollowingList`,
  `useFollowingFeed` (infinite queries).

  Consumes the sifa-api#673 endpoints; the API contract is locked there.

## 0.9.19

### Patch Changes

- 8616951: Add Leaflet (`pub.leaflet.*`) URL patterns and collection-to-app mapping. Per-document URL is `https://leaflet.pub/{rkey}`; profile fallback links to the marketing site since leaflet.pub has no per-user profile route. Consumed by sifa-web's upcoming leaflet activity card.

## 0.9.18

### Patch Changes

- f7c8812: Add optional `image` field to `ProfilePublication` for Standard.site article cover images (coverImage blob, with og:image fallback resolved server-side).

## 0.9.17

### Patch Changes

- ba1bddd: add @singi-labs/sifa-sdk/flags subpath with self-hosted twemoji country flags

  New optional subpath `@singi-labs/sifa-sdk/flags` exports `getFlagSvg(cc)` and
  `listSupportedCountryCodes()`. Ships 258 minified Twemoji regional-indicator
  SVGs (CC-BY 4.0, see `NOTICE`) so sifa-web's OG image renderer and the planned
  sifa-app can share flag assets without a CDN dependency at render time. Codes
  are ISO-3166 alpha-2 and lookups are case-insensitive. Refs the OG image spine
  redesign plan.

## 0.9.16

### Patch Changes

- e7d1066: Add optional `publicationUri`, `publicationUrl`, and `publicationName` to
  `ProfilePublication`. These carry the parent `site.standard.publication`
  reference for Standard.site articles so consumers can group a profile's
  articles by publication and render a per-publication subscribe affordance.
  Populated by sifa-api; undefined for Sifa/ORCID publications.

  Refs singi-labs/sifa-workspace#198.

## 0.9.15

### Patch Changes

- adeee0f: Fix `isVisibleActivityItem` for `app.beaconbits.beacon`: the lexicon field for a linked Bluesky post is `record.post` (a strongRef), not `record.postRef`. Beacons with a linked post but no shout were being hidden incorrectly. Caught while wiring the predicate into sifa-web's BeaconBitsCard.

## 0.9.14

### Patch Changes

- 8672b52: Add `isVisibleActivityItem(collection, record)` and the `ACTIVITY_VISIBILITY_RULES` registry. These let sifa-api and sifa-web share a single source of truth for "this record carries no card-worthy content" rules — e.g. BookHive shelf-adds without a review or stars, BeaconBits pins without a shout, Margin bookmarks without a source, Margin annotations without body text. Unknown collections default to visible, so the rule set is additive.

## 0.9.13

### Patch Changes

- b6be344: Add `@singi-labs/sifa-sdk/publishing` subpath: Zod schemas for the
  Standard.site lexicons (`publication`, `document`, `graph.subscription`,
  `graph.recommend`, `theme.basic`), the publisher allowlist (`leaflet.pub`,
  `pckt.blog`, `offprint.app`) with `matchPublisherByHost` / `matchPublisherByUri`
  helpers, and `StandardSiteEmbedView` types for rendering augmented
  activity items returned by sifa-api.

  Refs singi-labs/sifa-workspace#198, singi-labs/sifa-web#1095.

## 0.9.12

### Patch Changes

- a73382d: Add `linkHealth` field to `ActivityItem`. Carries the reachability state
  sifa-api enriches each `/api/activity` item with (`'ok' | 'broken' |
'unverifiable' | 'unknown'`). Also exports the new
  `ActivityItemLinkHealth` type. Additive and optional; legacy responses
  without the field continue to type-check.

  Replaces the local module augmentation sifa-web carried in
  sifa-web#1085.

## 0.9.11

### Patch Changes

- 5922b73: Generalize the hide-item surface so consumers can hide any profile section item, not just publications and Keytrace claims.
  - Adds `hidden?: boolean` to `ProfilePosition`, `ProfileEducation`, `ProfileCertification`, `ProfileProject`, `ProfileVolunteering`, `ProfileCourse`, `ProfileHonor`, `ProfileLanguage` (already on `ProfilePublication`, `ExternalAccount`).
  - Adds new generic fetchers and hooks targeting the unified `/api/profile/items/hide` and `/api/profile/items/bulk-hide` endpoints: `hideProfileItem`, `unhideProfileItem`, `bulkHideProfileItems`, `bulkUnhideProfileItems`, plus the corresponding `useHideProfileItem`, `useUnhideProfileItem`, `useBulkHideProfileItems`, `useBulkUnhideProfileItems`. All accept `{ itemType, source, itemId | itemIds }` where `itemType` covers every section with individual items and `source` distinguishes `pds`, `standard`, and `orcid` origins so future credential and endorsement sources extend without API churn.
  - Existing publication and Keytrace hide hooks are unchanged.

## 0.9.10

### Patch Changes

- ff43f37: Re-export `pickPrimaryPosition` (and its `PrimaryPositionCandidate` type) from the package's main entry. The helper landed in 0.9.8/0.9.9 but only via `./logic/index.js` — the explicit allowlist in `src/index.ts` didn't include it, so consumers couldn't import it from `@singi-labs/sifa-sdk`.

## 0.9.9

### Patch Changes

- 9de5272: Fix `Release` workflow: `npm publish` was running the package `prepare` script (which invokes `husky`) inside a lifecycle env where the pnpm-installed husky binary wasn't on PATH, breaking every publish. Pass `--ignore-scripts` to `npm publish` since the dist is already built by the workflow.

## 0.9.8

### Patch Changes

- 6c03494: Internal: harden CI release pipeline. All GitHub Actions pinned to commit SHAs, `--ignore-scripts` on every install, and the release workflow split into separate `build` and `publish` jobs so the OIDC-bearing publish job no longer installs project dependencies. No runtime or API changes.
- 543a493: Add `pickPrimaryPosition` helper that returns the user-flagged primary active position, falling back to the active position with the most recent `startedAt`. Use this in every surface that needs a single "current role" (profile hero, OG image, meta descriptions, JSON-LD) so they no longer diverge.

## 0.9.7

### Patch Changes

- 3ac2da8: Add URL patterns and collection-prefix mappings for two more atproto apps:

  - **ASQ** (`fyi.asq.*`): questions URL `https://asq.fyi/q/{did}/{rkey}`,
    profile fallback `https://asq.fyi`.
  - **Passports** (`social.passports.*`): profile fallback only,
    `https://passports.social/profile/{handle}`.

  Both apps already have cards in sifa-web. Without these entries in the SDK
  registry, `resolveCardUrl` returns `null` for them — which would cause the
  upcoming sifa-api scanner (singi-labs/sifa-workspace#196 PR 3) to silently
  skip 5-10% of activity-card URLs.

  Additive — no existing consumers change.

## 0.9.6

### Patch Changes

- 177cbfb: `resolveCardUrl` now absorbs two URL-correctness guards that previously lived only in
  sifa-web. Both prevent broken URLs that would 404 when users click activity cards (and
  when the upcoming sifa-api scanner HEAD-checks them):

  - **Bluesky collection guard** (sifa-web#1070 / sifa-web#1073): the per-item URL
    `https://bsky.app/profile/{handle}/post/{rkey}` is only valid for
    `app.bsky.feed.post`. Other `app.bsky.*` collections (`actor.status` with
    `rkey=self`, `graph.cancellation`, etc.) now fall back to the profile URL.
  - **Tangled repo-slug validation** (sifa-web#1071 / sifa-web#1072): multi-segment
    aggregate `record.name` values (whitespace, slashes, special chars) now fall back
    to the profile URL instead of producing 404 URLs like
    `https://tangled.sh/{handle}/atproto-snake%20azurite%20...`.

  These were just shipped in sifa-web as local fixes. Moving them into the SDK is a
  prerequisite for the sifa-web migration (singi-labs/sifa-workspace#196 PR 2) and the
  sifa-api scanner (PR 3) — all three call-sites need the same guards or broken-link
  detection drifts from what users actually click.

  No behaviour change for existing consumers — the guards only trim outputs that were
  already broken.

## 0.9.5

### Patch Changes

- 70ab0a7: Add `getActivityTier(nsid)` helper + activity-tier taxonomy types.

  Exposes the canonical `activity-tiers.json` taxonomy from `sifa-lexicons` as
  typed SDK helpers so consumers (sifa-web today, future sifa-app, third
  parties) can classify any AT Protocol NSID into one of three tiers
  (`creation`, `action`, `filtered`) without inlining the JSON.

  New exports: `getActivityTier`, `getLexiconEntry`, `getTierMeta`,
  `getActivityTaxonomyVersion`, `ACTIVITY_TIERS`, and the supporting types
  `ActivityTier`, `TierMeta`, `LexiconEntry`, `ActivityTaxonomy`.

  The taxonomy JSON is bundled into the build output (no runtime fetch) and
  defaults unknown NSIDs to `filtered` so consumers never leak unclassified
  records to public profile surfaces.

- 684f8a4: Add `resolveCardUrl(item)` and `getAppIdForCollection(collection)` helpers, plus the
  `APP_URL_PATTERNS` / `COLLECTION_TO_APP` registry, under a new `cards/` module.

  `resolveCardUrl` returns the canonical clickable URL for an activity item (the same URL
  the sifa-web activity cards render), or `null` when the item is not clickable. This is
  the single source of truth that both sifa-web (UI) and sifa-api (the upcoming external
  URL health scanner, singi-labs/sifa-workspace#196) will use, so broken-link detection
  lines up with what users actually click.

  The helper handles the per-collection bespoke URL patterns currently inlined in the card
  components: tangled per-repo URLs, kipclip bookmark targets, margin source URLs,
  smokesignal RSVP/event uri parsing, standard-document siteUrl+path, and generic
  `record.url` fallback, with pattern-based per-item/profile URLs as the final fallback.

  No behaviour change for existing consumers — this is additive. sifa-web will migrate to
  the helper in a follow-up.

## 0.9.4

### Patch Changes

- 62e0af2: Add `codeberg`, `gitlab`, `forgejo`, and `gitea` to the platform taxonomy so users can link non-GitHub forge accounts as labeled external accounts.
- 89316a6: Add `limitCombiningMarks` and `sanitizeDisplayText` utilities under `format/`.
  Caps stacked Unicode combining marks (Zalgo defence) and strips bidi
  formatting controls (LRM/RLM/etc.) from untrusted PDS record text before
  rendering, preventing vertical-overflow attacks where a single record can
  visually bleed over neighbouring UI.

## 0.9.3

### Patch Changes

- e22aebc: Add optional `givenName` and `familyName` to `ProfileSelfRecordSchema` and the
  `Profile` interface, matching the additive `id.sifa.profile.self` lexicon
  change in `sifa-lexicons@0.6.2`. Adds a `formatStructuredName(givenName,
familyName)` helper that returns `${given} ${family}` (Schema.org Person
  order), one of the two if only one is present, or `undefined` so callers can
  fall back to `displayName`.

## 0.9.2

### Patch Changes

- 8d1b8b5: Extend `fontFallbackStacks.sans` and `fontFallbackStacks.display` with international script fallbacks (Noto Sans, Noto Sans Arabic/Devanagari/Thai/Hebrew) and OS-installed CJK fonts (Hiragino, Yu Gothic, PingFang SC/TC, Microsoft YaHei/JhengHei, Apple SD Gothic Neo, Malgun Gothic, Noto Sans CJK). Mirrors the chain shipped in sifa-web#1011. The brand font and generic terminator stay in the same positions; consumers depending on the existing stacks see additive entries only.

## 0.9.1

### Patch Changes

- 8cb613e: Add `OPEN_TO_OPTIONS` and `getOpenToLabelKey` covering all 8 `id.sifa.defs#openToWorkStatus` lexicon `knownValue`s, including the `commissions` token introduced in sifa-lexicons #41. Mirrors the `INDUSTRY_OPTIONS` `{ value, labelKey }` shape so consumers can run the `labelKey` through their own i18n layer. Resolves the legacy `id.sifa.defs#mentoring` alias to `mentoringOthers` for backward compatibility with records written before the lexicon migration. Lexicon-anchored tests catch future drift.

## 0.9.0

### Minor Changes

- 295a018: Extend `NetworkMapGenerationJob` with optional `position` and `etaSeconds` fields, surfaced by the backend queue + ETA system landing in singi-labs/sifa-api#529.

  - `position?: number` — queue rank when the job is still pending and hasn't been picked up by the worker (0 = next to run).
  - `etaSeconds?: number` — estimated remaining time, derived from the median historical duration for the user's follow-count bucket.

  Both are optional, so consumers built against the previous shape keep working unchanged. Frontends that want to render queue position or ETA can opt in by reading the new fields.

## 0.8.1

### Patch Changes

- a43aeab: Add `EMPLOYMENT_TYPE_LABELS` / `EMPLOYMENT_TYPE_GROUPS` / `getEmploymentTypeLabel` and `WORKPLACE_TYPE_LABELS` / `WORKPLACE_TYPE_OPTIONS` / `getWorkplaceTypeLabel` taxonomies covering every `id.sifa.defs#employmentType` and `id.sifa.defs#workplaceType` lexicon `knownValue`. Tests anchor the taxonomies against the lexicon to catch future drift.

## 0.8.0

### Minor Changes

- 1f026b9: Add `network-map` query fetchers for the personal-network visualization feature (SIF-73).

  Exports `initiateNetworkMapGeneration`, `checkNetworkMapJobStatus`, `fetchNetworkMap`, the `isNetworkMapResponse` discriminator, and the supporting types (`NetworkMapNode`, `NetworkMapEdge`, `NetworkMapGraphData`, `NetworkMapResponse`, `NetworkMapGenerationJob`, `NetworkMapPendingJob`). Targets the matching API endpoints in `sifa-api` (singi-labs/sifa-api#527).

## 0.7.10

### Patch Changes

- 7fc646a: Internal: release workflow now authenticates the changesets action with a fine-grained PAT (`CHANGESETS_TOKEN`) instead of the default `GITHUB_TOKEN`. This is purely infrastructure: bot-authored "Version Packages" PRs can now trigger the required `check` CI without needing a manual close/reopen. No public API change.

## 0.7.9

### Patch Changes

- 4f33f04: Add optional `discoverable` field to `ProfileSelfRecordSchema` and the `Profile` type. Mirrors `id.sifa.profile.self.discoverable` (sifa-lexicons 0.6.1). Absence is treated as default-true. Consumers gate noindex / sitemap exclusion on `discoverable === false`.

## 0.7.8

### Patch Changes

- 9a7a8c7: Add profile dimensions logic alongside profile completeness. New exports from the main entry: `countFilledDimensions`, `dimensionsFromInputs`, `profileToDimensionInputs`, `getFilledDimensionsMap`, `MIN_SKILLS`, `DIMENSIONS_MAX_SCORE`, and the supporting types.

  This is the canonical source of truth for the 6-key dimension map (avatar, headline, about, currentPosition, skills, education) that the Sifa homepage uses to route between V3 ("building") and V4 ("established") variants. Lives in `src/logic/` next to the existing completeness scoring so both surfaces share one place to evolve.

  Existing in-place implementations in `sifa-web/src/lib/profile-dimensions.ts` will migrate to this SDK entry in a follow-up PR; sifa-api will start computing the same number on the session check by importing from the SDK so frontend and backend cannot drift on what "filled" means.

  Additive change. No existing exports modified.

## 0.7.7

### Patch Changes

- 998c195: Add `@singi-labs/sifa-sdk/tokens` subpath -- Sifa brand design tokens encoded from `Singi Labs/brand/design-system.md`.

  ### Why

  Phase 6.3 of the SDK extraction plan (revised 2026-05-16). Captures the design-system spec values as TS constants so the planned `sifa-app` (React Native) can consume the same brand foundations without forking. `sifa-web` already implements these in `globals.css`; Phase 6.4 will refactor it to source the strings from this module where Tailwind-4's CSS-first config permits.

  ### Exports

  ```ts
  import {
    colors,
    fonts,
    fontFallbackStacks,
    iconSet,
    iconWeights,
  } from '@singi-labs/sifa-sdk/tokens';

  colors.primary; // '#4385BE'  Flexoki Blue (Sifa accent)
  colors.secondary; // '#8B7EC8'  Flexoki Purple (shared)
  fonts.sans; // 'iA Writer Quattro'
  fonts.display; // 'Space Grotesk'
  fonts.mono; // 'Source Code Pro'
  fontFallbackStacks.sans; // "'iA Writer Quattro', -apple-system, ..."
  fontFallbackStacks.display; // "'Space Grotesk', 'iA Writer Quattro', system-ui, sans-serif"
  fontFallbackStacks.mono; // "'Source Code Pro', ui-monospace, ..."
  iconSet; // 'phosphor'
  iconWeights.uiChrome; // 'regular'
  iconWeights.interactive; // 'bold'
  iconWeights.decorative; // 'duotone'
  ```

  ### What's intentionally NOT in this module

  - **Neutral color scales** (background, surface, border, text). These come from Radix Colors at runtime via CSS variables; encoding them as TS constants would misrepresent how they're consumed.
  - **Spacing / breakpoint scales.** sifa-web uses Tailwind's defaults; no Sifa-specific scale exists yet. Add later if needed.
  - **CSS variable strings, Style Dictionary output, design-token JSON formats.** Decision baked in (2026-05-14, reaffirmed 2026-05-16): TS constants only. Consumers translate to their own format.

  ### Versioning

  Patch bump -- purely additive, no API changes elsewhere. (Per pre-1.0 convention: patches for additive changes; reserve minors for substantial milestones like closing out a whole phase.)

## 0.7.6

### Patch Changes

- f4eed30: Add `completenessScore` / `completenessPercent` / `COMPLETENESS_MAX_SCORE` + the `ProfileCompletion` type to the root barrel (Phase 6.2 -- business logic predicates).

  ### Why

  `profile-completeness.ts` previously lived in `sifa-web/src/lib/` with a comment noting it was "mirrored in sifa-api". Audit showed sifa-api builds the underlying `ProfileCompletion` shape inline (in SQL for admin-stats queries, in route handlers elsewhere) but didn't have a duplicate scoring function. Moving the function to the SDK establishes a canonical source of truth that both clients can consume going forward.

  ### What's exported

  ```ts
  import {
    COMPLETENESS_MAX_SCORE,
    completenessScore,
    completenessPercent,
    type ProfileCompletion,
  } from '@singi-labs/sifa-sdk';
  ```

  - `COMPLETENESS_MAX_SCORE` -- the total signal count (`6`)
  - `completenessScore(c: ProfileCompletion): number` -- integer 0..6
  - `completenessPercent(c: ProfileCompletion): number` -- rounded 0..100 (discrete: `{0, 17, 33, 50, 67, 83, 100}`)
  - `ProfileCompletion` -- shape: `{ hasHeadline, hasAbout, positionCount, educationCount, skillCount, certificationCount }`

  ### Layout

  New `src/logic/` subdirectory in the SDK; exported via the root barrel (no separate subpath -- only ~50 LOC, doesn't justify a subpath split). Follow-up phase 6.2 PRs will adopt this in sifa-web (delete local copy) and optionally in sifa-api (import the interface type for shape consistency).

  ### Versioning

  Patch bump -- purely additive.

## 0.7.5

### Patch Changes

- 4856729: Add optional flat location fields to the `Profile` type (`locationCountry`, `locationRegion`, `locationCity`, `locationLocality`, `countryCode`).

  ### Why

  sifa-api emits these fields at the response root during the additive response window for `community.lexicon.location.address`. The SDK's `Profile` type didn't declare them, forcing consumers (notably sifa-web's profile page and embed JSON route) to cast through `Profile & Partial<{...}>` at every read site. Declaring them on the type retires those casts.

  All five fields are marked `@deprecated` with JSDoc and point at the structured `locations[]` array (and the entry with `isPrimary: true`) as the canonical shape. The flat fields stay in the type until sifa-api drops them from the response.

  ### Type change

  ```ts
  export interface Profile {
    // ...
    location?: LocationValue | null;
    locations?: ProfileLocation[];

    /** @deprecated Prefer locations[].locationCountry */
    locationCountry?: string | null;
    /** @deprecated Prefer locations[].locationRegion */
    locationRegion?: string | null;
    /** @deprecated Legacy alias for locationLocality */
    locationCity?: string | null;
    /** @deprecated Prefer locations[].locationLocality */
    locationLocality?: string | null;
    /** @deprecated Prefer locations[].countryCode */
    countryCode?: string | null;
    // ...
  }
  ```

  ### Versioning

  Patch bump (additive, optional fields).

## 0.7.4

### Patch Changes

- 247ce08: Add `@singi-labs/sifa-sdk/query/fetchers` subpath export -- a pure, React-free entry point for Next.js React Server Components, edge runtimes, and any context where hooks are unavailable.

  ### Why

  The existing `/query` barrel bundles both pure fetchers and React-using hooks/Provider into a single output file. tsup's `splitting: false` config means the `'use client'` directives at the per-file level get merged into one big file with no directive, so consuming bundlers (notably Next.js RSC) evaluate the entire module on the server and trip on `createContext` from the Provider.

  This subpath exposes only the fetchers + types + the `apiFetch`/`apiWrite` helpers + the `sifaQueryKeys` factory. No React imports. Safe to import from RSC.

  ### Usage

  ```ts
  // Server Component
  import { fetchRoadmapVotes } from '@singi-labs/sifa-sdk/query/fetchers';

  const votes = await fetchRoadmapVotes({ baseUrl: process.env.NEXT_PUBLIC_API_URL! });
  ```

  Client components continue importing from `@singi-labs/sifa-sdk/query` to get hooks + Provider.

  ### What's exported

  Every fetcher and type from the existing `/query` barrel: profile, profile-mutations, positions (CRUD + skill linking + primary), education, skills, generic records, profile-locations, external-accounts, endorsements, keytrace-claims, publications, stats, apps, search, discovery, follow, activity, endorsement count, network stream, reactions (read + write), quoted posts, roadmap (read + write), destructive ops. Plus `sifaQueryKeys`, `ApiError`, `apiFetch`, `apiFetchOrNull`, `apiWrite`, `apiWriteCreate`, and every related type.

  Excluded: `SifaProvider`, `useSifaConfig`, and every `use*` hook.

  ### Versioning

  Patch bump.

## 0.7.3

### Patch Changes

- 46eeb4c: Phase 5A.3 final -- reactions + roadmap + destructive mutations. Completes the sweep.

  ### Reactions

  - `createReaction(targetUri, appId, targetCid?)` / `useCreateReaction`. Returns a discriminated-union result instead of the generic `WriteResult` shape because reactions have a distinct `scope_insufficient` failure that triggers an OAuth scope-upgrade flow rather than an error toast. The hook surfaces `requiredScope` on `403 ScopeInsufficient` so the caller can re-authorize.
  - `deleteReaction(targetUri, appId)` / `useDeleteReaction` -- standard `WriteResult` shape.

  Both mutation hooks invalidate `sifaQueryKeys.reactions.all()` on success (any cached `useReactionStatus` view containing the affected URI needs a refresh).

  ### Roadmap

  - `castRoadmapVote(key)` / `useCastRoadmapVote`
  - `retractRoadmapVote(key)` / `useRetractRoadmapVote`

  Both invalidate `sifaQueryKeys.roadmap.all()` on success.

  ### Destructive operations

  - `resetProfile(deletePdsData)` / `useResetProfile` -- wipes the user's Sifa profile. Invalidates `sifaQueryKeys.all()` on success.
  - `deleteAccount(deletePdsData)` / `useDeleteAccount` -- deletes the account. Returns the deleted `handle` for confirmation UIs. Clears the entire query cache (`queryClient.clear()`) on success since the user is effectively logged out.

  `deletePdsData: true` also deletes the corresponding records on the user's PDS; `false` leaves them intact for possible re-indexing.

  ### Note on `requestReactionScope`

  `requestReactionScope` from `sifa-web/src/lib/reactions-api.ts` is **not** ported. It uses `sessionStorage` and `window.location` directly and is fundamentally browser-only; it stays in sifa-web's `web-internal-api.ts` when the 5B cleanup lands.

  ### Phase 5A.3 complete

  With this PR, every mutation from `sifa-web/src/lib/{profile-api,reactions-api,roadmap-votes-api}.ts` lives in the SDK. Next milestone: **Phase 5B** -- TanStack Query Provider integration in sifa-web, then the consumer sweep, then cleanup.

  ### Versioning

  Patch bump. PR 5 of 5 (final) in the Phase 5A.3 sweep.

- 4ec960f: Phase 5A.3 foundation -- write-mutation helpers, profile-core mutations, and a `createPosition` endpoint fix.

  ### New foundation in `@singi-labs/sifa-sdk/query`

  - **`apiWrite` / `apiWriteCreate` helpers** on the `client.js` module. Wrap `apiFetch` with the never-throws contract used by all sifa-web mutations: return a structured `WriteResult` (or `CreateResult`) on both success and failure, and preserve the `pdsHost` field when the AppView reports a PDS-side failure (issue #167).
  - **`WriteResult` / `CreateResult` types moved to `client.js`** and re-exported from `positions.js` for backwards compatibility. Shared across every mutation in this phase.

  ### Bug fix: `createPosition`

  - **Endpoint fixed:** was `POST /api/positions`, now correctly `POST /api/profile/position` (matches sifa-api).
  - **Return shape fixed:** the fetcher used to throw on errors; it now returns `{ success: false, error, pdsHost? }` like every other mutation. The hook contract is unchanged (still resolves the mutation; consumers inspect `result.success`).
  - The hook was unused in sifa-web, so this is not a breaking change in practice.

  ### New profile-core mutations (in `fetchers/profile-mutations.js`)

  - **`updateProfileSelf` / `useUpdateProfileSelf`** -- update the authenticated user's `id.sifa.profile.self` record (headline, about, industries, location, openTo, preferredWorkplace, availability).
  - **`updateProfileOverride` / `useUpdateProfileOverride`** -- override aggregated profile fields with sifa-specific values; `null` clears the override.
  - **`refreshPds` / `useRefreshPds`** -- re-pull `app.bsky.actor.profile` from the user's PDS. Returns freshly resolved `displayName` and `avatar`.
  - **`uploadAvatar` / `useUploadAvatar`** -- multipart upload (accepts `File` or `Blob`). 30s default timeout.
  - **`deleteAvatarOverride` / `useDeleteAvatarOverride`** -- revert to PDS avatar.

  All five hooks accept an `ownerHandleOrDid` argument so they can invalidate the correct profile cache entry on success. Each forwards the TanStack v5 four-arg `onSuccess` signature (`data, variables, onMutateResult, context`).

  ### New read: `searchSkills`

  - **`searchSkills` / `useCanonicalSkillSearch`** -- canonical-skill DB lookup at `/api/skills/search`. Distinct from the existing `fetchSkillSuggestions` (`/api/search/skills`), which is the profile-skill typeahead. Returns `[]` on empty input or any error.
  - New query key entry: `sifaQueryKeys.search.canonicalSkills(query, limit)`.

  ### Versioning

  Patch bump. This is PR 1 of 5 in the Phase 5A.3 mutation sweep; remaining PRs cover positions/education/skills, locations/external-accounts/endorsements, publications, and reactions/roadmap/destructive ops.

- eda7851: Phase 5A.3 locations -- profile locations + external accounts + endorsements + keytrace claims.

  ### Profile locations

  - `createProfileLocation`, `updateProfileLocation`, `deleteProfileLocation` and matching hooks.
  - `ProfileLocationAddress` payload accepts both `{country, locality}` (community.lexicon.location.address) and `{countryCode, city}` (legacy) during the migration; sifa-api's union schema resolves either.

  ### External accounts

  - `fetchExternalAccounts` / `useExternalAccounts` -- the read endpoint from `sifa-web/src/lib/profile-api.ts` (leftover from 5A.2b).
  - `createExternalAccount` / `useCreateExternalAccount` -- returns `rkey` AND the server-resolved `feedUrl` (sifa-api inspects the target for RSS feeds).
  - `updateExternalAccount`, `deleteExternalAccount` and matching hooks.
  - `setExternalAccountPrimary`, `unsetExternalAccountPrimary` and matching hooks.
  - `verifyExternalAccount` / `useVerifyExternalAccount` -- triggers server-side keytrace verification; returns `{ verified, verifiedVia }` on success.
  - New query key: `sifaQueryKeys.profile.externalAccounts(handleOrDid)`. External-account mutations invalidate both this key and `sifaQueryKeys.profile.byHandle`.

  ### Endorsements

  - `createEndorsement` / `useCreateEndorsement`. The hook takes the endorsed user's handle/DID (not the endorser's) so it can invalidate the right profile + endorsement-count caches.

  ### Keytrace claims

  - `hideKeytraceClaim`, `unhideKeytraceClaim` and matching hooks.

  ### Versioning

  Patch bump. PR 3 of 5 in the Phase 5A.3 sweep.

- 1175837: Phase 5A.3 publications -- hide/unhide for ORCID, standard, and Sifa-authored publications + ORCID refresh.

  ### ORCID publications

  - `hideOrcidPublication(config, putCode)` / `useHideOrcidPublication`
  - `unhideOrcidPublication(config, putCode)` / `useUnhideOrcidPublication`
  - `refreshOrcidPublications` / `useRefreshOrcidPublications` -- re-pulls the user's ORCID publications. Returns `{ added, removed }` counts. The server returns inline `{ error: '...' }` (not via HTTP status) on quota / linkage failures; the SDK folds that into `{ success: false, error }` to keep the contract consistent.

  ### Standard publications (auto-imported)

  - `hideStandardPublication(config, uri)` / `useHideStandardPublication`
  - `unhideStandardPublication(config, uri)` / `useUnhideStandardPublication`
  - `bulkHideStandardPublications(config, uris[])` / `useBulkHideStandardPublications`
  - `bulkUnhideStandardPublications(config, uris[])` / `useBulkUnhideStandardPublications`

  ### Sifa publications (`id.sifa.profile.publication`)

  - `hideSifaPublication(config, rkey)` / `useHideSifaPublication`
  - `unhideSifaPublication(config, rkey)` / `useUnhideSifaPublication`

  All hooks accept an `ownerHandleOrDid` argument for cache invalidation and forward the TanStack v5 four-arg `onSuccess` signature.

  ### Versioning

  Patch bump. PR 4 of 5 in the Phase 5A.3 sweep.

- 7d5a6bf: Phase 5A.3 sections -- generic record CRUD + positions/education/skills mutation surface.

  ### Generic record CRUD escape hatch

  For sections without a dedicated endpoint (certifications, projects, publications, volunteering, honors, languages, courses):

  - `createRecord(config, collection, data)` / `useCreateRecord`
  - `updateRecord(config, collection, rkey, data)` / `useUpdateRecord`
  - `deleteRecord(config, collection, rkey)` / `useDeleteRecord`

  Routes to `POST|PUT|DELETE /api/profile/records/<collection>/<rkey?>`.

  ### Position mutations (new)

  - `updatePosition`, `deletePosition` / `useUpdatePosition`, `useDeletePosition`
  - `setPositionPrimary`, `unsetPositionPrimary` / `useSetPositionPrimary`, `useUnsetPositionPrimary`
  - `linkSkillToPosition`, `unlinkSkillFromPosition` / `useLinkSkillToPosition`, `useUnlinkSkillFromPosition`. `link` is idempotent (no fetch when the skill is already linked) and strips `null` `location` from the PUT body so JSON.stringify drops it.

  ### Education mutations (new)

  - `createEducation`, `updateEducation`, `deleteEducation` and matching hooks.

  ### Skill mutations (new)

  - `createSkill`, `updateSkill`, `deleteSkill` and matching hooks.

  ### Hook contract

  All mutation hooks accept an `ownerHandleOrDid` argument for cache invalidation and forward the TanStack v5 four-arg `onSuccess` signature. Position hooks invalidate both `sifaQueryKeys.profile.byHandle(owner)` and `sifaQueryKeys.position.byOwner(owner)`. Other section hooks invalidate the profile cache only.

  ### Versioning

  Patch bump. PR 2 of 5 in the Phase 5A.3 sweep.

## 0.7.2

### Patch Changes

- 97debea: Add quoted-post batch resolution to `@singi-labs/sifa-sdk/query`:

  - **`resolveQuotedPosts(config, uris, options?)`** — batches AT-URIs into chunks of `QUOTED_POSTS_BATCH_MAX` (20) and fires them in parallel against `POST /api/quoted-posts/resolve`. Auto-deduplicates the input. Returns `Record<uri, QuotedPostResult>`; failed URIs are absent from the map. Supports `cookieHeader` for Next.js RSC server-side calls.
  - **Result types**: `QuotedPostView` (resolved snapshot — author, text, createdAt, optional images), `QuotedPostResult` (`'ok' | 'deleted' | 'unavailable'`), `QuotedPostAuthor`, `QuotedPostImage`, `ResolveQuotedPostsOptions`.
  - **`ActivityItem`** gains two optional fields: `quotedPost` (inlined when the server already resolved via the Bluesky AppView) and `quotedPostUri` (when the client needs to lazy-batch via this fetcher).

  These mirror the response contract added in `sifa-api` (issue singi-labs/sifa-workspace#178). Pairs with the consumer changes in `sifa-web`.

## 0.7.1

### Patch Changes

- 32a36eb: Add activity, endorsement count, and network stream count read endpoints to `@singi-labs/sifa-sdk/query`:

  - **Activity:** `fetchHeatmapData` / `useHeatmapData`, `fetchActivityTeaser` / `useActivityTeaser`, `fetchActivityFeed` / `useActivityFeed`. The teaser and feed support `cookieHeader` for RSC server-side calls; the teaser caps upstream wait at 8s so SSR cannot hang.
  - **Endorsements:** `fetchEndorsementCount` / `useEndorsementCount` -- count of confirmed endorsements for a DID. Returns 0 on error or unexpected shape.
  - **Stream:** `fetchNetworkStreamCount` / `useNetworkStreamCount` -- count of items in the authenticated user's network stream digest. Returns 0 on 404 (the endpoint may not be shipped yet) or any other error.

  Plus supporting result types (`HeatmapDay`, `HeatmapResponse`, `ActivityItem`, `ActivityTeaserResponse`, `ActivityFeedResponse`, `FetchActivityTeaserOptions`, `FetchActivityFeedOptions`, `FetchNetworkStreamCountOptions`) and query-key entries (`sifaQueryKeys.activity.*`, `sifaQueryKeys.endorsement.*`, `sifaQueryKeys.stream.*`).

  These mirror the existing endpoints in `sifa-web/src/lib/api.ts`. Behavior preserved including the safe-default error contracts (null / 0) and the response-shape guards on the count endpoints.

  Part of the Phase 5A.2b sifa-app readiness work. Reactions and roadmap reads follow in subsequent patch releases.

- 3a560e7: Add reactions read endpoints to `@singi-labs/sifa-sdk/query`:

  - **`fetchReactionStatus` / `useReactionStatus`** -- batch-look up reaction state for multiple URIs. Returns `{}` for an empty input (no network call) and `null` on any error.
  - **`checkAppAccount` / `useAppAccountCheck`** -- check whether the authenticated viewer has an account on a given ATproto app. Returns `null` on any error.

  Both fetchers support `cookieHeader` for Next.js RSC server-side calls.

  Plus supporting result types (`ReactionStatus`, `AccountCheckResult`, `FetchReactionStatusOptions`, `CheckAppAccountOptions`) and query-key entries (`sifaQueryKeys.reactions.*`: `all`, `status`, `accountCheck`).

  These mirror the read endpoints in `sifa-web/src/lib/reactions-api.ts`. Behavior preserved including the empty-input shortcut on `fetchReactionStatus` and the safe-default `null` error contract.

  Part of the Phase 5A.2b sifa-app readiness work. Roadmap reads follow in the next patch release; reactions mutations land separately in 5A.3.

- fd699ec: Add roadmap vote read endpoints to `@singi-labs/sifa-sdk/query`:

  - **`fetchRoadmapVotes` / `useRoadmapVotes`** -- public roadmap vote tallies keyed by item. Returns `{}` on any error.
  - **`fetchMyRoadmapVotes` / `useMyRoadmapVotes`** -- list of roadmap items the authenticated viewer has voted on. Returns `[]` on any error or when the response payload's `voted` field is missing. Supports `cookieHeader` for Next.js RSC server-side calls.

  Plus supporting result types (`RoadmapVoter`, `RoadmapVotesResponse`, `FetchMyRoadmapVotesOptions`) and query-key entries (`sifaQueryKeys.roadmap.*`: `all`, `votes`, `myVotes`).

  These mirror the read endpoints in `sifa-web/src/lib/roadmap-votes-api.ts`. Behavior preserved including the safe-default error contracts and the `data.voted` extraction guard.

  Completes the Phase 5A.2b read-endpoint sweep. Roadmap vote mutations (`castRoadmapVote`, `retractRoadmapVote`) land in 5A.3 alongside the other mutations.

- 0f4e378: Add stats, apps registry, hidden apps, and AT Fund link read endpoints to `@singi-labs/sifa-sdk/query`:

  - **Stats:** `fetchStats` / `useStats` -- public homepage stats (profile count, avatar samples, ATproto growth metrics).
  - **Apps:** `fetchAppsRegistry` / `useAppsRegistry` (public catalog of ATproto apps surfaced by Sifa), `fetchHiddenApps` / `useHiddenApps` (the authenticated user's hidden-apps list, with optional `cookieHeader` for RSC server-side calls).
  - **Profile:** `fetchAtFundLink` / `useAtFundLink` -- profile's AT Fund link, indexed by DID.

  Plus supporting result types (`StatsResponse`, `AppRegistryEntry`, `HiddenApp`, `FetchHiddenAppsOptions`) and query-key entries (`sifaQueryKeys.stats.*`, `sifaQueryKeys.apps.*`, `sifaQueryKeys.profile.atFundLink`).

  These mirror the existing endpoints in `sifa-web/src/lib/api.ts`. Behavior preserved including the safe-default error contracts (null / empty array) and the `cookieHeader` forwarding pattern for Next.js RSC server-side calls.

  Part of the Phase 5A.2b sifa-app readiness work. Remaining read endpoints (activity, reactions, roadmap) follow in subsequent patch releases; mutations land separately.

## 0.7.0

### Minor Changes

- 796bc66: Add discovery and search read endpoints to `@singi-labs/sifa-sdk/query`:

  - **Search:** `fetchSearchProfiles` / `useSearchProfiles`, `fetchSkillSuggestions` / `useSkillSuggestions`, `fetchSearchFilters` / `useSearchFilters`
  - **Discovery:** `fetchSimilarProfiles` / `useSimilarProfiles`, `fetchSuggestions` / `useSuggestions`, `fetchSuggestionCount` / `useSuggestionCount`, `fetchFeaturedProfile` / `useFeaturedProfile`
  - **Follow:** `fetchFollowing` / `useFollowing`

  Plus the supporting result types (`ProfileSearchResult`, `SearchFilters`, `SearchResponse`, `SkillSearchResult`, `FilterOptions`, `SimilarProfile`, `SuggestionProfile`, `SuggestionsResponse`, `FeaturedProfile`, `FollowProfile`, `FollowingResponse`) and query-key entries (`sifaQueryKeys.search.*`, `sifaQueryKeys.discovery.*`, `sifaQueryKeys.follow.*`).

  These mirror the read endpoints currently in `sifa-web/src/lib/api.ts`. Behavior preserved including the "no input, no fetch" shortcut on search and skill suggestions, the `cookieHeader` forwarding pattern for Next.js RSC server-side calls, and the safe-default error behavior (empty arrays / null / 0).

  Part of the Phase 5 sifa-app readiness work. Remaining read endpoints (activity, stats, reactions, roadmap, settings) follow in a subsequent release; mutations land separately.

## 0.6.0

### Minor Changes

- 6ef1c9e: Add the `@singi-labs/sifa-sdk/query` subpath: TanStack Query integration for the Sifa AppView.

  **Foundation:**

  - `apiFetch` / `apiFetchOrNull` — typed HTTP client with 429 retry, timeout, injectable `fetch`, Next.js cache hints, and `ApiError` for non-2xx
  - `SifaProvider` / `useSifaConfig` — React context for SDK configuration (`baseUrl`, optional custom `fetch`)
  - `sifaQueryKeys` — hierarchical query key factory rooted under `['sifa', ...]`

  **Pilot endpoints (more will be added in subsequent releases as part of the full migration):**

  - `fetchProfile` / `useProfile` — read a profile by handle or DID
  - `createPosition` / `useCreatePosition` — create a position record, invalidates owner profile cache on success

  **Peer dependencies (optional):** `@tanstack/react-query@^5.100.0` and `react@>=19`. The main SDK entry has no React dependency; only the `/query` subpath requires them.

  This is the foundation of the query layer for sifa-app and the SDK migration of sifa-web. Subsequent SDK releases will port the remaining ~60 sifa-api endpoints currently called from sifa-web.

## 0.5.0

### Minor Changes

- 7db1a24: Add Zod schemas for all 15 `id.sifa.*` record types: `ProfileSelf`, `ProfilePosition`, `ProfileEducation`, `ProfileSkill`, `ProfileCertification`, `ProfileCourse`, `ProfileExternalAccount`, `ProfileHonor`, `ProfileLanguage`, `ProfileProject`, `ProfilePublication`, `ProfileVolunteering`, `Endorsement`, `EndorsementConfirmation`, `GraphFollow`. Plus shared helpers for AT Protocol formats (`didSchema`, `atUriSchema`, `cidSchema`, `datetimeSchema`, `languageTagSchema`, `uriSchema`, `strongRefSchema`, `selfLabelsSchema`) and a grapheme-aware `maxGraphemes` refinement that matches the lexicon `maxGraphemes` semantic.

  Hand-written from the lexicon JSON. Each schema is exported from the main entry and via a new `./schemas` subpath. `knownValues` constraints are advisory per the lexicon spec -- unknown values are accepted.

  Adds `zod@4.4.3` as a pinned runtime dependency.

## 0.4.1

### Patch Changes

- c18ed17: `formatLocation` now prefers the new `locality` field (community.lexicon.location.address) over the legacy `city` slot, with a fallback to `city` so values produced before the sifa-api alias migration still render correctly during the additive transition window. No breaking change -- the fallback preserves existing behavior for callers that only set `city`.

## 0.4.0

### Minor Changes

- 74a8498: Export `findIndustry` and `getIndustryLabelKey` helpers from the taxonomy module. The functions already lived in the file (extracted as part of `industry-taxonomy.ts` in 0.1.0) but were not re-exported from the package barrel.

## 0.3.0

### Minor Changes

- 39ae35c: Add `LocationValue.locality` and `ProfileLocation.locationLocality` to mirror the `community.lexicon.location.address` field names. Both are optional and additive -- existing consumers that use `city` / `locationCity` continue to work during the sifa-api alias window (see singi-labs/sifa-api#440 / #441).

## 0.2.0

### Minor Changes

- 3172c1a: Add `employmentType?: string` to `ProfilePosition`. Mirrors the existing `id.sifa.defs#employmentType` lexicon field that the AppView has been indexing and returning for some time. Values are `id.sifa.defs#*` token URIs (e.g. `id.sifa.defs#fullTime`, `id.sifa.defs#fellowship`).

  Refs singi-labs/sifa-workspace#176.

## 0.1.0

### Minor Changes

- 581cd94: Extract pure formatting and parsing helpers from `sifa-web` into the SDK under `src/format/`:

  - `formatRelativeTime(dateString)` -- string-based, validates, returns `""` for invalid/future dates, has seconds + years buckets
  - `formatDistanceToNow(date: Date)` -- Date-based, returns `"just now"` for sub-minute, has weeks bucket, no years bucket
  - `truncateGraphemes(value, maxLen)` -- grapheme-aware truncation with ellipsis, emoji-safe
  - `sortByDateDesc(items, extract)` and the four extractors (`dateRangeExtractor`, `lexiconDateExtractor`, `singleDateExtractor`, `certDateExtractor`)
  - `formatLocation`, `parseLocationString`, `countryCodeToFlag`
  - `sanitizeHandleInput` -- strips `bsky.app/profile/`, `at://`, `@`, http(s)://; appends `.bsky.social` to bare usernames; preserves DIDs
  - PDS utilities: `pdsProviderFromApi`, `getHandleStem`, `getDisplayLabel`, `getPdsDisplayName`, `detectPdsProvider`, `PdsProvider` interface
  - WCAG contrast helpers: `isValidRgbColor`, `rgbToString`, `relativeLuminance`, `contrastRatio`, `meetsContrastAA`, `RgbColor` interface

  The two relative-time formatters are intentionally both exported -- they have different signatures, validation behavior, and output buckets. Picking a unified API is out of scope for this PR.

- 2d60366: Extract domain taxonomies from `sifa-web` into the SDK:

  - `CONTINENTS` + `getContinent(countryCode)` and `ContinentCode` union
  - `COUNTRIES` (ISO 3166-1 fallback list)
  - `INDUSTRY_OPTIONS` two-level taxonomy and `IndustryOption` type
  - `SKILL_CATEGORIES`, `SkillCategory`, `CATEGORY_ORDER`, `CATEGORY_LABELS` -- consolidated from two separate sources in `sifa-web`
  - `dedupeSkills` and `groupSkillsByCategory` plus `MergedProfileSkill` type
  - Platform data layer: `PLATFORM_LABELS`, `PLATFORM_OPTIONS`, `PlatformId`, `isKnownPlatform`, `getPlatformLabel`, `getFaviconUrl`

  Platform icon mapping stays platform-specific and remains in `sifa-web` (and will go into `sifa-app` separately) -- the SDK exposes the data, consumers map identifiers to their own icon components.

- 1485db4: Extract Sifa API response types from `sifa-web` into the SDK. Adds `Profile` and supporting interfaces (positions, education, skills, endorsements, locations, certifications, projects, publications, volunteering, honors, languages, courses, external accounts, trust stats, active apps, feed items, PDS provider info). Also adds the `LanguageProficiency` union and a few extracted nested interfaces (`PublicationContributor`, `ExternalAccountKeytraceClaim`, `ProfileIndustry`, `ProfileOverrideSource`). `SIFA_SDK_VERSION` is now injected at build time from `package.json`.
