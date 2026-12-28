---
'@singi-labs/sifa-sdk': patch
---

Added `fetchNetworkMapGroupNames`, `saveNetworkMapGroupName`, and `deleteNetworkMapGroupName` to `@singi-labs/sifa-sdk` for custom network map group names, with the `NetworkMapGroupNames` type. Save and delete take the map's `generatedAt`, so a name never lands on a group of a newer map.
