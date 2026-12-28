---
'@singi-labs/sifa-sdk': patch
---

`BlobProxyVariant` gains `large`, `video` and `document` for media on project and talk records (singi-labs/sifa-workspace#832). New exports `BLOB_PROXY_VARIANTS` (the variant list) and `BLOB_PROXY_VARIANT_KINDS` (image, video or document per variant, exhaustive over the type) so sifa-api can key its route tables on them. How each variant is produced is the sifa-api route's contract; `blobProxyUrl`, `thumb` and `avatar` are unchanged.
