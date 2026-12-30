---
'@singi-labs/sifa-sdk': patch
---

Fix `<sifa-badge>` failing to load with the default configuration. The default AppView base is now `https://sifa.id`, which serves the Sifa API; the previous default `https://api.sifa.id` has no DNS record. An `api` attribute with a trailing slash now works correctly.
