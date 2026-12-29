---
'@singi-labs/sifa-sdk': patch
---

Every write schema array now caps at the lexicon cap (`LEXICON_ARRAY_CAPS`): skills, tools, links, members, collaborators, events, intendedAudiences, coSpeakers, relatedIdentifiers and `self.langs`/`industries` at 500, publication authors at 10,000, `preferredWorkplace` at its 6 known values. Sifa's editors limit adding items; that limit never applied to what a record another app wrote already holds, and a Sifa save no longer fails on count. `openTo`, `skill.contexts` and the claim request's `entityRefs` keep their own caps.
