---
'@singi-labs/sifa-sdk': patch
---

`ProfileProject` and `ProjectView` gain `labels`, the record's self-label values (declared in getProfileView 0.15.21; sifa-api serves them from its project-labels release). `shouldGateAdultMedia` and `hasAdultContent` accept bare label values as well as Bluesky label objects, so a project gallery follows the same viewer content preferences as Bluesky cards; `isAdultContentLabel` is the shared type guard. Project JSON-LD leaves media out for adult-labelled records (singi-labs/sifa-workspace#832).
