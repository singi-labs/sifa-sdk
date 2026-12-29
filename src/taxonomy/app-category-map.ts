/**
 * Maps every AT Protocol app Sifa tracks to its `AppCategoryId`. Single source
 * of truth for what category an app belongs to; sifa-api and sifa-web both
 * import from here.
 *
 * Add a new app: pick the category whose generic glyph best represents the
 * activity. If no existing category fits, add a new one to APP_CATEGORIES
 * rather than introducing a per-app override.
 */

import type { AppCategoryId } from './app-categories.js';

export const APP_CATEGORY_MAP = {
  // Backend-scanned (sifa-api APP_REGISTRY)
  bluesky: 'Posts',
  tangled: 'Code',
  github: 'Code',
  // Posts ingested from a verified Fediverse (ActivityPub) account. Like
  // github, there is no PDS collection behind it -- its own scanner owns the
  // app-stats row.
  fediverse: 'Posts',
  // Items ingested from a verified RSS or Atom feed: blogs, newsletters,
  // podcast and channel feeds. Categorized as Articles rather than Posts
  // because the common case is a long-form blog entry with a title.
  rss: 'Articles',
  smokesignal: 'Events',
  // is.using.item — tools and gear shared on uses.at (a public list per person).
  'uses-at': 'Lists',
  flashes: 'Photos',
  grain: 'Photos',
  pixl: 'Photos', // pics.pixl.image — photo posts on pixl.pics
  whitewind: 'Articles',
  frontpage: 'Links',
  pastesphere: 'Pastes',
  standard: 'Articles',
  aetheros: 'Pages',
  roomy: 'Social',
  keytrace: 'Verification',
  popfeed: 'Reviews',
  streamplace: 'Video',
  semble: 'Research',
  youandme: 'Social',
  leaflet: 'Articles',
  colibri: 'Social',
  collectivesocial: 'Lists',
  bookhive: 'Reviews',
  beaconbits: 'Places',
  passports: 'Places',
  asq: 'Q&A',
  spark: 'Posts',
  nooki: 'Social',
  atstore: 'Reviews',
  plyr: 'Music',
  anisota: 'Posts',
  atfund: 'Endorsements',
  crate: 'Articles',
  atmorsvp: 'Events',
  opensocial: 'Social',
  // eu.atcommons.member — a self-asserted declaration of belonging to a
  // national AT Protocol community commons (atproto.nl, atproto.eu, ...).
  // Same shape as the colibri / opensocial membership commitment.
  atcommons: 'Social',
  // Kevara speaker-directory listing — a professional speaking-availability
  // declaration (talk topics, formats like keynote/panel/conference-talk).
  // Grouped under Events as the closest fit (speaking engagements).
  kevara: 'Events',
  // Marque domain registrar — a domain registration record is a dated
  // identity/ownership action, surfaced as a "registered a domain" event.
  marque: 'Domains',
  // ATCR (io.atcr) — distributed OCI container registry. The portfolio entry
  // is io.atcr.repo.page (a published repository with a markdown README);
  // manifests and tags are low-level artifacts excluded backend-side.
  atcr: 'Code',
  // Batch onboard — apps surfaced on high-volume profiles. Each gives its
  // collections a named pill + category icon instead of a raw NSID.
  mcp: 'Code', // app.mcp.server — published MCP servers (name/tools/language)
  userinput: 'Social', // app.userinput — roadmap discussions + replies
  minomobi: 'Music', // com.minomobi.music.composition — authored music
  voxport: 'Video', // com.voxport.podcast.series — podcast series
  badges: 'Verification', // community.lexicon.badge.award — signed earned credentials
  atvouch: 'Endorsements', // dev.atvouch.graph.vouch — trust vouches
  watsm: 'Code', // io.calabro.watsm.program — published WASM programs
  plonk: 'Pastes', // li.plonk.paste — text pastes
  alternativeproto: 'Links', // net.alternativeproto.submission — app-directory listings
  papili: 'Links', // one.papili.post — link posts
  vit: 'Code', // org.v-it.skill — published agent skills
  lifepo: 'Social', // st.lifepo.lifeEvent — life-event timeline
  streamthought: 'Posts', // stream.thought.blip — microblog thoughts
  waow: 'Photos', // tech.waow.* — doodl drawings (dominant), polls, slides
  lichen: 'Pages', // wiki.lichen — wiki notes + wikis
  // Onboard from aramzs.xyz profile audit — new named pills.
  aetherdocs: 'Slides', // os.aether.docs.presentation — authored slide decks
  kich: 'Recipes', // io.kich.recipe.recipe — authored recipes
  margin: 'Research', // at.margin.{note,annotation} — web-annotation notes with a body
  // Onboard from moll.dev profile audit.
  recipe: 'Recipes', // exchange.recipe.recipe — authored recipes on recipe.exchange

  // Onboard from willow.sh profile audit.
  guestbook: 'Social', // dev.baileytownsend.guestbook.entry — a note left on someone's cross-site guestbook

  // Onboard from trezy.codes profile audit.
  atmobb: 'Social', // app.atmobb.discussion.{thread,reply} — federated forum threads + replies

  // Onboard from aaronstevenwhite.io profile audit.
  chive: 'Research', // pub.chive.eprint.submission — preprints on chive.pub

  // Onboard from helene-cook.eu profile audit.
  zeens: 'Photos', // app.photosky.collection — curated photo collections on zeens.app

  // Onboard from scanash.com profile audit.
  locale: 'Translations', // at.locale.{project,translation} — localization projects and authored translation strings on locale.at
  pckt: 'Posts', // blog.pckt.mini.post — microblog posts with no site.standard.document twin

  // Onboard from the holke.xyz profile audit (impact-funding ecosystem).
  hypercerts: 'Impact', // org.hypercerts.{claim.activity,collection} — authored claims of work done, and the project collections that group them
  certified: 'Endorsements', // app.certified.{badge.award,actor.membership} — endorsements issued to another DID, and group memberships
  impactindexer: 'Reviews', // org.impactindexer.review.comment — written reviews of a hypercert claim
  pinksea: 'Art', // com.shinolabs.pinksea.oekaki — hand-drawn artwork posted to the PinkSea oekaki BBS

  // Onboard from the tijs.org profile audit.
  dropanchor: 'Places', // app.dropanchor.checkin — location check-ins (place, geo, optional review text)

  // Onboard from the angrydutchman.houseofmadness.org profile audit.
  askeverything: 'Q&A', // app.askeverything.feed.answer — authored answers to community questions
  greengale: 'Articles', // app.greengale.blog.entry — authored blog posts (title, subtitle, Markdown body)
  kut: 'Social', // social.kut.community.membership — joining a Kut community (a commitment)

  // Onboard from the upcoming profile-of-the-day audit.
  atmob: 'Pastes', // in.atmob.paste.{document,bundle} — authored text/code pastes on atmob.in
  tokono: 'Video', // ma.tokono.byov.video — authored videos hosted via the tokono.ma "bring your own video" feature
  portable: 'Social', // agency.portable.membership — joining a community (a commitment), attested by another actor
  rpgactor: 'Art', // actor.rpg.sprite + equipment.rpg.item: a pixel-art RPG character and the equipment items it was given

  // Web-only (rendered in pills/cards via sifa-web atproto-apps.ts;
  // no backend scan collection yet)
  linkat: 'Links',
  kipclip: 'Links',
  statusphere: 'Social',
  // 2026-09-28 profile-of-the-day queue onboards.
  lexidraw: 'Art', // app.lexidraw.scene — named whiteboard drawings
  leadsheet: 'Music', // fm.leadsheet.sheet — authored chord sheets and tabs
  brickster: 'Art', // at.brickster.creation — 3D brick builds
  // 2026-10-06 profile-of-the-day queue onboards.
  skillz: 'Code', // supply.skillz.skill — authored agent skills (SKILL.md) on skillz.supply
  birdsplace: 'Places', // place.birds.sighting — logged bird sightings with photo, notes, and location
  skymap: 'Places', // blue.skymap.geo.map — authored maps of places (features inline)
  // 2026-10-20 profile-of-the-day queue onboards.
  opendeck: 'Flashcards', // space.opendeck.deck — authored language-flashcard decks
  chiverecipes: 'Recipes', // com.chive.recipe — authored recipes on chive.pages.dev
  atbb: 'Posts', // space.atbb.post — forum posts and replies on atBB forums
  passingreads: 'Reviews', // org.passingreads.book.note — notes on shared physical books
  isnot: 'Reviews', // at.isnot.review — adjective-tag micro-reviews (is / is not)
  // 2026-12-29 profile-of-the-day queue onboards.
  atmosynth: 'Music', // at.atmosynth.patch — authored modular synth patches
} as const satisfies Record<string, AppCategoryId>;

export type KnownAppId = keyof typeof APP_CATEGORY_MAP;

export function isKnownAppId(appId: string): appId is KnownAppId {
  return Object.prototype.hasOwnProperty.call(APP_CATEGORY_MAP, appId);
}

export function categoryForApp(appId: string): AppCategoryId | undefined {
  return isKnownAppId(appId) ? APP_CATEGORY_MAP[appId] : undefined;
}
