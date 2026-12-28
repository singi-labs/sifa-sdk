---
'@singi-labs/sifa-sdk': patch
---

Read schemas (`schemas/*`, not `schemas/write/*`) no longer carry Sifa's editor limits. They accept arrays up to the caps targeted in singi-labs/sifa-workspace#833 (the lexicon change follows): `publication.authors` up to 10,000; links, members, collaborators, skills, tools, aliases, addresses, entityRefs, industries, intendedAudiences, coSpeakers, relatedIdentifiers, evidence and `self.langs` up to 500; `self.preferredWorkplace` up to its 6 known values. The caps live in the new `LEXICON_ARRAY_CAPS` export. Fixes two drifted caps (`preferredWorkplace` 3, org `addresses`/`links` 10) and adds the missing `self.industries` and `project.events` read fields, which were stripped on parse. Write schemas are unchanged.
