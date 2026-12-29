---
'@singi-labs/sifa-sdk': patch
---

`LEXICON_ARRAY_CAPS.authors` is 6,000, down from 10,000, matching sifa-lexicons 0.16.0. The largest known author list is 5,154 (ATLAS and CMS, 2015), and 6,000 authors fit the one-block record limit of about 1 MiB at realistic name lengths; 10,000 could not be promised to. This tightens what the publication read and write schemas accept; no stored record has more than 48 authors.
