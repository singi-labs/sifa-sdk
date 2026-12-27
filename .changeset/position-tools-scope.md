---
"@singi-labs/sifa-sdk": patch
---

Position updates no longer send `tools`; sifa-api keeps them on update. Removes `ProfilePosition.tools` and the `ToolRef` type added in 0.25.5.
