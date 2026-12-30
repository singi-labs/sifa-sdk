---
'@singi-labs/sifa-sdk': patch
---

New network map share fetchers: `shareNetworkMap` uploads a PNG for a graph, with `unshareNetworkMap`, `fetchNetworkMapShareStatus`, `fetchPublicNetworkMapShare` for public share pages, and `networkMapShareImageUrl`. `fetchNetworkMapPerson` returns a person card with follower counts per network and whether they have a Sifa profile. `apiFetch` options gain `rawBody` for non-JSON uploads.
