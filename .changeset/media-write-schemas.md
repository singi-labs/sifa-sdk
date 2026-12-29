---
'@singi-labs/sifa-sdk': patch
---

Accept `media` on the project and presentation write schemas and `links` on the project write schema. Items and links reuse the read schemas and carry no count cap, so a save keeps everything another app wrote; an unknown media `$type` must be an NSID reference. `null` clears either field. Add `parseBlobProxyUrl` and `mediaItemFromView`, which turn a served media item back into its record item for editors.
