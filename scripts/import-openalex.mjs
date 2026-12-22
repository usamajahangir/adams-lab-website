#!/usr/bin/env node
/**
 * Import new publications from OpenAlex into Sanity.
 *
 *   npm run import:pubs                 # default: works since 2018
 *   npm run import:pubs -- --since 2015
 *   npm run import:pubs -- --dry-run
 *
 * Needs SANITY_AUTH_TOKEN (a token with write access) in the environment, e.g.
 *   node --env-file=studio/.env.local scripts/import-openalex.mjs
 *
 * - Lab members are tagged automatically by matching author names against each
 *   member's name and "Name spellings on papers" in the Studio.
 * - Existing publications are never changed, so edits made in the Studio are safe.
 *   Duplicates are detected by DOI and by title.
 */
import { createClient } from '@sanity/client';

const AUTHOR_ID = 'A5024053642'; // Ahmed Jawad Qureshi on OpenAlex

const args = process.argv.slice(2);
const since = Number(args[args.indexOf('--since') + 1]) || 2018;
const dryRun = args.includes('--dry-run');

const token = process.env.SANITY_AUTH_TOKEN;
if (!token && !dryRun) throw new Error('Set SANITY_AUTH_TOKEN (or use --dry-run).');
const sanity = createClient({ projectId: '8fl7rmhw', dataset: 'production', apiVersion: '2026-12-22', token, useCdn: false });

const norm = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/^dr\.?\s+/, '').replace(/[.\-]/g, ' ').replace(/\s+/g, ' ').trim();

// name + aliases -> member _id
const nameToId = new Map();
for (const m of await sanity.fetch(`*[_type == "member"]{ _id, name, aliases }`)) {
  for (const n of [m.name, ...(m.aliases ?? [])]) nameToId.set(norm(n), m._id.replace(/^drafts\./, ''));
}

const existing = await sanity.fetch(`*[_type == "publication"]{ title, doi }`);
const dois = new Set(existing.map((p) => p.doi?.toLowerCase()).filter(Boolean));
const titles = new Set(existing.map((p) => norm(p.title)));

// fetch all pages from OpenAlex
const works = [];
let cursor = '*';
while (cursor) {
  const url = new URL('https://api.openalex.org/works');
  url.searchParams.set('filter', `author.id:${AUTHOR_ID},from_publication_date:${since}-01-01,type:article|review|preprint|book-chapter`);
  url.searchParams.set('per-page', '100');
  url.searchParams.set('cursor', cursor);
  url.searchParams.set('select', 'doi,title,publication_year,publication_date,type,primary_location,authorships');
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OpenAlex ${res.status}: ${await res.text()}`);
  const json = await res.json();
  works.push(...json.results);
  cursor = json.results.length ? json.meta.next_cursor : null;
}

let added = 0;
const tx = sanity.transaction();
for (const w of works) {
  if (!w.title) continue;
  const title = w.title.replace(/<[^>]+>/g, '').trim();
  const doi = w.doi?.replace('https://doi.org/', '') ?? '';
  if ((doi && dois.has(doi.toLowerCase())) || titles.has(norm(title))) continue;

  const authors = w.authorships.map((a) => a.author.display_name);
  const members = [...new Set(authors.map((a) => nameToId.get(norm(a))).filter(Boolean))];
  const source = w.primary_location?.source;
  const venue = source?.display_name ?? 'Unpublished';
  const type =
    w.type === 'preprint' ? 'preprint'
    : w.type === 'book-chapter' ? 'book-chapter'
    : source?.type === 'conference' || /procedia|proceedings|conference/i.test(venue) ? 'conference'
    : 'journal';

  tx.create({
    _type: 'publication', title, authors, venue, year: w.publication_year,
    ...(w.publication_date ? { date: w.publication_date } : {}),
    type, ...(doi ? { doi } : {}),
    members: members.map((id, i) => ({ _type: 'reference', _ref: id, _key: `m${i}` })),
  });
  titles.add(norm(title)); if (doi) dois.add(doi.toLowerCase());
  added++;
  console.log(`${dryRun ? '[dry] ' : ''}+ ${w.publication_year}  ${title.slice(0, 80)}  [${members.length} member(s)]`);
}

if (!dryRun && added) await tx.commit();
console.log(`\n${added} new publication(s) (checked ${works.length} OpenAlex works since ${since}).`);
