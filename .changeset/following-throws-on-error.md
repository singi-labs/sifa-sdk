---
'@singi-labs/sifa-sdk': minor
---

`fetchFollowing` now throws an `ApiError` with the response status on non-ok responses and rethrows network errors, instead of resolving with `{ follows: [] }`, so a failed request is no longer indistinguishable from an empty follow list. Wrap calls in try/catch or use your query error state; the `useFollowing` hook now reports errors through React Query's error state.
