export { formatCompanyName } from './company-name.js';
export { normalizeLegalForm } from './normalize-legal-form.js';
export { normalizeCompanyKey } from './normalize-company-key.js';
export { formatIsoTitle, formatRelativeTime } from './format-time.js';
export { formatPresentationDuration } from './format-duration.js';
export {
  formatCredentialDateRange,
  formatDateRange,
  formatCompactDateRange,
  formatPositionDateRange,
  formatTimelineDate,
} from './timeline.js';
export {
  collapseContributors,
  type CollapseContributorsOptions,
  type CollapsedContributors,
} from './collapse-contributors.js';
export {
  summarizePresentationDeliveries,
  type PresentationDeliverySummary,
} from './summarize-deliveries.js';
export {
  certDateExtractor,
  dateRangeExtractor,
  lexiconDateExtractor,
  singleDateExtractor,
  sortByDateDesc,
} from './sort-by-date.js';
export { normalizeDoi } from './doi.js';
export { openAlexWorkUrl } from './openalex.js';
export {
  BLOB_PROXY_VARIANT_KINDS,
  BLOB_PROXY_VARIANTS,
  blobProxyUrl,
  parseBlobProxyUrl,
  type BlobProxyVariant,
  type BlobProxyVariantKind,
} from './blob-proxy-url.js';
export {
  formatRelationship,
  parseEndorsementComment,
  type ParsedEndorsementComment,
} from './endorsement-context.js';
export { sanitizeHandleInput } from './handle-utils.js';
export { countryCodeToFlag, formatLocation, parseLocationString } from './location-utils.js';
export { locationSegments } from './location-segments.js';
export type {
  LocationSegment,
  LocationSegmentKind,
  LocationSegmentsOptions,
} from './location-segments.js';
export {
  detectPdsProvider,
  formatNameWithHonorifics,
  formatStructuredName,
  getDisplayLabel,
  getHandleStem,
  getPdsDisplayName,
  pdsProviderFromApi,
  type PdsProvider,
} from './pds-utils.js';
export { resolveEmbed, youtubeVideoId, youtubeThumbnailUrl, type EmbedResult } from './embed.js';
export { buildTalkSlug, parseTalkRkey, slugifyTitle } from './talk-slug.js';
export { buildMetaDescription } from './meta-description.js';
export type { MetaDescriptionInput, MetaDescriptionPosition } from './meta-description.js';
export { limitCombiningMarks, sanitizeDisplayText } from './text-sanitize.js';
export { truncateGraphemes } from './text-truncate.js';
export { formatDisplayUrl } from './format-display-url.js';
export type { DisplayUrl, FormatDisplayUrlOptions, UrlPathPolicy } from './format-display-url.js';
export { formatDistanceToNow } from './time-utils.js';
export {
  contrastRatio,
  isValidRgbColor,
  meetsContrastAA,
  relativeLuminance,
  rgbToString,
  type RgbColor,
} from './wcag-contrast.js';
