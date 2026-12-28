---
'@singi-labs/sifa-sdk': patch
---

`OrgClaimRequestSchema` caps `entityRefs` at 20 again (`ORG_CLAIM_ENTITY_REFS_MAX`), matching the sifa-api claim route: each ref costs a database resolution, and the claim body is the wizard's own output. This tightens what the schema accepts compared to the previous release; sifa-api already rejected more than 20. The other claim arrays keep the lexicon cap.
