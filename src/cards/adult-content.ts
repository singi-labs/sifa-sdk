/**
 * Adult-content gating for labelled items: Bluesky activity items and Sifa
 * records with self-labels.
 *
 * Bluesky's official moderation labeler attaches content labels to
 * `app.bsky.feed.defs#postView.labels`; a Sifa record author attaches
 * `com.atproto.label.defs#selfLabels` to their own record, which getProfileView
 * serves as `ProfileProject.labels` (singi-labs/sifa-workspace#832). The four
 * sex-and-violence labels below are the ones we hide by default on Sifa: media
 * is replaced with an `<AdultContentWarning>` placeholder card in sifa-web.
 * Authenticated viewers can reveal per-card, subject to their content
 * preferences (`shouldGateAdultMedia`); anonymous viewers cannot.
 *
 * The list mirrors Bluesky's own globalLabelStrings; if the official set
 * grows (e.g. a new `extreme-violence` label), update this constant.
 *
 * Why a constant + predicate live in the SDK: the same logic needs to run
 * in sifa-web today and sifa-app tomorrow, and the API only forwards the
 * raw labels — the hide decision is a client concern.
 */

export const ADULT_CONTENT_LABELS = ['porn', 'sexual', 'nudity', 'graphic-media'] as const;

export type AdultContentLabel = (typeof ADULT_CONTENT_LABELS)[number];

/** Whether a label value is one of the adult-content labels Sifa gates on. */
export function isAdultContentLabel(val: string): val is AdultContentLabel {
  return (ADULT_CONTENT_LABELS as readonly string[]).includes(val);
}

/**
 * A single label entry as emitted by `app.bsky.feed.defs#postView.labels`.
 * Matches `com.atproto.label.defs#label` (the on-wire shape after the AppView
 * resolves a `postView`). `neg: true` marks a retraction.
 */
export interface ActivityLabel {
  val: string;
  src: string;
  uri: string;
  cts?: string;
  neg?: boolean;
}

/** A label as a Bluesky label object or a bare self-label value. */
export type LabelLike = string | { val: string; neg?: boolean };

/** One shape for both label sources; a bare value is never a retraction. */
export function normalizeLabel(label: LabelLike): { val: string; neg?: boolean } {
  return typeof label === 'string' ? { val: label } : label;
}

/**
 * Return true if the item carries at least one adult-content label that is
 * not negated, whatever the viewer's preferences. Items without a `labels`
 * field (every non-Bluesky source, legacy responses) are treated as safe.
 * Accepts Bluesky label objects and bare record self-label values
 * (`ProfileProject.labels`). For the viewer-aware decision use
 * `shouldGateAdultMedia`; for blur-versus-hide use `effectiveContentVisibility`.
 */
export function hasAdultContent(item: { labels?: ReadonlyArray<LabelLike> }): boolean {
  const labels = item.labels;
  if (!labels || labels.length === 0) return false;
  return labels.some((label) => {
    const entry = normalizeLabel(label);
    return !entry.neg && isAdultContentLabel(entry.val);
  });
}
