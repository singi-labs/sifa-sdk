---
'@singi-labs/sifa-sdk': patch
---

Network map fetchers accept an optional `graph` option (`sifa`, `bluesky` or `tangled`) for generating, loading and naming groups. `NetworkMapResponse` and `NetworkMapGenerationJob` gain an optional `graph` field, and the new `fetchNetworkMapGraphs` returns per-graph follow counts and whether a cached map exists.
