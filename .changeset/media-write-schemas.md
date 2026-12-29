---
'@singi-labs/sifa-sdk': patch
---

Accept `media` on the project and presentation write schemas and `links` on the project write schema. Items reuse the read schemas, so a save keeps every item another app wrote, unknown `$type` included; `null` clears either field.
