---
'@singi-labs/sifa-sdk': patch
---

Org profile write and request schemas (`OrgProfileWriteSchema`, `OrgProfileUpdateRequestSchema`, `OrgClaimRequestSchema`) cap `addresses`, `links`, `aliases`, `entityRefs` and `industries` at `LEXICON_ARRAY_CAPS.default` (500) instead of Sifa's editor limits of 10 and 20. An editor limit bounds adding items, not what an existing record holds; the SDK no longer refuses a record another app wrote within the lexicon cap. The matching sifa-api route caps and the sifa-web save path follow in their own changes. String limits are unchanged.
