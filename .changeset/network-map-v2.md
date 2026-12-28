---
'@singi-labs/sifa-sdk': minor
---

The network map response is now format version 2: positions are computed server-side (x, y), with broad groups and subgroups, backbone edges as node index pairs with a mutual flag, a groups list with centroids, viewer info, and new stats. Breaking change: `NetworkMapGraphData` is removed, `NetworkMapNode`, `NetworkMapEdge`, and `NetworkMapResponse` are reshaped, `NetworkMapGroup` is new, and `isNetworkMapResponse` now checks for version 2.
