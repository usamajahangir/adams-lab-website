// One-off import of the site's original JSON content (migrations/seed) and images/videos (public) into Sanity.
// Safe to re-run: documents are matched by slug / title and updated instead of duplicated,
// and Sanity de-duplicates identical asset uploads.
//
// usage (from studio/):  node --env-file=.env.local migrations/import-json.mjs
// needs SANITY_AUTH_TOKEN with write access.
import { createClient } from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const DATA = path.join(ROOT, 'studio/migrations/seed')
const PUBLIC = path.join(ROOT, 'public')
const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'))

const token = process.env.SANITY_AUTH_TOKEN
if (!token) throw new Error('Set SANITY_AUTH_TOKEN (see studio/.env.local)')
const client = createClient({ projectId: '8fl7rmhw', dataset: 'production', apiVersion: '2026-12-22', token, useCdn: false })

const uploaded = new Map()
async function asset(publicPath, kind) {
  if (!publicPath) return undefined
  const file = path.join(PUBLIC, publicPath)
  if (!fs.existsSync(file)) { console.warn('  missing file', publicPath); return undefined }
  if (!uploaded.has(file)) {
    const doc = await client.assets.upload(kind, fs.createReadStream(file), { filename: path.basename(file) })
    uploaded.set(file, doc._id)
  }
  return { _type: kind, asset: { _type: 'reference', _ref: uploaded.get(file) } }
}
const image = (p) => asset(p, 'image')
const file = (p) => asset(p, 'file')
const key = (i) => `k${i.toString(36)}${Math.random().toString(36).slice(2, 8)}`
const opt = (v) => (v === '' || v == null ? undefined : v)
const clean = (o) => JSON.parse(JSON.stringify(o)) // drop undefined

/** Create a document, or update the existing one found by `query`. Returns its _id. */
async function upsert(type, query, params, fields) {
  const existing = await client.fetch(query, params)
  if (existing) {
    await client.patch(existing).set(clean(fields)).commit()
    return existing
  }
  const doc = await client.create(clean({ _type: type, ...fields }))
  return doc._id
}

// ---- Site settings (singleton) -------------------------------------------------------
const site = read('site.json')
await client.createOrReplace(clean({
  _id: 'siteSettings', _type: 'siteSettings',
  name: site.name, fullName: site.fullName, tagline: site.tagline, focus: site.focus,
  contactHeading: site.contact.heading, contactLead: site.contact.lead, labName: site.contact.labName,
  university: site.contact.university, building: site.contact.building, address: site.contact.address,
  email: site.contact.email, mapUrl: opt(site.contact.mapUrl), note: opt(site.contact.note),
}))
console.log('site settings ✓')

// ---- Research areas -------------------------------------------------------------------
const researchIds = new Map()
for (const r of read('research.json')) {
  const id = await upsert('researchArea', '*[_type=="researchArea" && slug.current==$s][0]._id', { s: r.id }, {
    title: r.title, slug: { _type: 'slug', current: r.id }, cardTitle: opt(r.cardTitle), short: r.short,
    summary: r.summary, description: r.description, image: await image(r.image),
    gallery: await Promise.all(r.gallery.map(async (g, i) => ({ ...(await image(g)), _key: key(i) }))),
    capabilities: r.capabilities, order: r.order,
  })
  researchIds.set(r.id, id)
  console.log('research ✓', r.id)
}

// ---- Team members ----------------------------------------------------------------------
const memberIds = new Map()
for (const m of read('team.json')) {
  const links = Object.fromEntries(Object.entries(m.links ?? {}).filter(([, v]) => v))
  const id = await upsert('member', '*[_type=="member" && slug.current==$s][0]._id', { s: m.id }, {
    name: m.name, slug: { _type: 'slug', current: m.id }, role: m.role, group: m.group, status: m.status,
    photo: await image(m.photo), years: opt(m.years), bio: opt(m.bio), interests: m.interests ?? [],
    summary: opt(m.summary), projectAreas: m.projectAreas ?? [], email: opt(m.email), links,
    order: m.order === 100 ? undefined : m.order, aliases: m.aliases ?? [],
  })
  memberIds.set(m.id, id)
}
console.log('team ✓', memberIds.size)

// ---- Events / news ---------------------------------------------------------------------
for (const n of read('news.json')) {
  await upsert('event', '*[_type=="event" && title==$t && date==$d][0]._id', { t: n.title, d: n.date }, {
    title: n.title, kind: n.kind, date: n.date, endDate: opt(n.endDate), dateLabel: opt(n.dateLabel),
    summary: opt(n.summary), location: opt(n.location), link: opt(n.link), image: await image(n.image),
  })
}
console.log('events ✓')

// ---- Publications ----------------------------------------------------------------------
let pubs = 0
for (const p of read('publications.json')) {
  await upsert('publication', '*[_type=="publication" && title==$t][0]._id', { t: p.title }, {
    title: p.title, authors: p.authors, venue: p.venue, year: p.year, date: opt(p.date), type: p.type,
    doi: opt(p.doi), url: opt(p.url),
    members: (p.members ?? []).filter((m) => memberIds.has(m)).map((m, i) => ({ _type: 'reference', _ref: memberIds.get(m), _key: key(i) })),
  })
  pubs++
}
console.log('publications ✓', pubs)

// ---- Videos & gallery (singleton) ------------------------------------------------------
const media = read('media.json')
await client.createOrReplace(clean({
  _id: 'mediaSettings', _type: 'mediaSettings',
  hero: { video: await file(media.hero.video), poster: await image(media.hero.poster), label: media.hero.label, caption: media.hero.caption },
  showcaseEyebrow: media.showcase.eyebrow, showcaseTitle: media.showcase.title, showcaseLead: opt(media.showcase.lead),
  showcase: await Promise.all(media.showcase.items.map(async (it, i) => ({
    _type: 'showcaseItem', _key: key(i), title: it.title, caption: it.caption,
    video: await file(it.video), poster: await image(it.poster), image: await image(it.image), orientation: it.orientation,
    research: it.research ? { _type: 'reference', _ref: researchIds.get(it.research) } : undefined,
  }))),
  gallery: await Promise.all(media.gallery.map(async (g, i) => ({ ...(await image(g)), _key: key(i) }))),
}))
console.log('videos & gallery ✓')
console.log('assets uploaded:', uploaded.size)
