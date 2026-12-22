import { defineCollection, reference, z } from 'astro:content';
import { file } from 'astro/loaders';
import { sanity, img, opt } from './lib/sanity';

/**
 * Content is edited in Sanity (studio/) and loaded here at build time.
 * Each entry's id is its slug ("Web address" in the Studio), which is also its page URL.
 * Projects are still a local JSON file while that section is hidden.
 */

const fromSanity = <T,>(query: string, map: (doc: T) => Record<string, unknown> & { id: string }) => async () =>
  (await sanity.fetch<T[]>(query)).map(map);

type Doc = Record<string, any>;

/** Optional text: empty string "" is treated as "not set". */
const optUrl = z.union([z.string().url(), z.literal('')]).optional();
const optStr = z.string().optional();

const members = defineCollection({
  loader: fromSanity<Doc>(`*[_type == "member" && defined(slug.current)]`, (m) => ({
    id: m.slug.current,
    name: m.name,
    role: m.role,
    group: m.group,
    status: m.status ?? 'current',
    photo: img(m.photo, 640, 640),
    email: opt(m.email),
    years: opt(m.years),
    bio: m.bio ?? '',
    interests: m.interests ?? [],
    summary: m.summary ?? '',
    projectAreas: m.projectAreas ?? [],
    links: m.links ?? {},
    aliases: m.aliases ?? [],
    order: m.order ?? 100,
  })),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    group: z.enum(['director', 'postdoc', 'staff', 'phd', 'msc', 'ra', 'intern']),
    status: z.enum(['current', 'alumni']).default('current'),
    photo: optStr,
    email: z.union([z.string().email(), z.literal('')]).optional(),
    years: optStr,
    bio: z.string().default(''),
    interests: z.array(z.string()).default([]),
    /** Research summary. Separate paragraphs with a blank line; lines starting with "- " become a list. */
    summary: z.string().default(''),
    /** Project areas the member worked on (shown as chips on their profile). */
    projectAreas: z.array(z.string()).default([]),
    links: z
      .object({
        website: optUrl,
        scholar: optUrl,
        linkedin: optUrl,
        github: optUrl,
        orcid: optUrl,
        researchgate: optUrl,
      })
      .default({}),
    /** Other spellings of the name used on papers — used to auto-tag publications. */
    aliases: z.array(z.string()).default([]),
    order: z.number().default(100),
  }),
});

const research = defineCollection({
  loader: fromSanity<Doc>(`*[_type == "researchArea" && defined(slug.current)]`, (r) => ({
    id: r.slug.current,
    title: r.title,
    cardTitle: opt(r.cardTitle),
    short: r.short,
    summary: r.summary,
    description: r.description ?? [],
    image: img(r.image, 1920),
    gallery: (r.gallery ?? []).map((g: Doc) => img(g, 1920)).filter(Boolean),
    capabilities: r.capabilities ?? [],
    order: r.order ?? 100,
  })),
  schema: z.object({
    title: z.string(),
    /** Title used on the home page card */
    cardTitle: optStr,
    /** Short name used in menus */
    short: z.string(),
    summary: z.string(),
    /** Paragraphs shown on the research page */
    description: z.array(z.string()).default([]),
    image: z.string(),
    gallery: z.array(z.string()).default([]),
    capabilities: z.array(z.string()).default([]),
    order: z.number().default(100),
  }),
});

const publications = defineCollection({
  loader: fromSanity<Doc>(
    `*[_type == "publication"]{ ..., "memberSlugs": members[]->slug.current }`,
    (p) => ({
      id: p._id,
      title: p.title,
      authors: p.authors ?? [],
      venue: p.venue ?? '',
      year: p.year,
      date: opt(p.date),
      type: p.type ?? 'journal',
      doi: opt(p.doi),
      url: opt(p.url),
      members: (p.memberSlugs ?? []).filter(Boolean),
    }),
  ),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    venue: z.string(),
    year: z.number(),
    date: z.union([z.coerce.date(), z.literal('')]).optional().transform((d) => (d === '' ? undefined : d)),
    type: z.enum(['journal', 'conference', 'preprint', 'book-chapter', 'thesis']).default('journal'),
    doi: optStr,
    url: optUrl,
    pdf: optStr,
    members: z.array(reference('members')).default([]),
    projects: z.array(reference('projects')).default([]),
  }),
});

const news = defineCollection({
  loader: fromSanity<Doc>(`*[_type == "event"]`, (n) => ({
    id: n._id,
    title: n.title,
    kind: n.kind ?? 'news',
    date: n.date,
    endDate: opt(n.endDate),
    dateLabel: opt(n.dateLabel),
    summary: opt(n.summary),
    location: opt(n.location),
    link: opt(n.link),
    image: img(n.image, 1600),
  })),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['event', 'news', 'award', 'paper']).default('news'),
    date: z.coerce.date(),
    endDate: z.union([z.coerce.date(), z.literal('')]).optional().transform((d) => (d === '' ? undefined : d)),
    /** Date text exactly as shown, e.g. "June 15th – 17th 2026" */
    dateLabel: optStr,
    summary: optStr,
    location: optStr,
    link: optUrl,
    image: optStr,
  }),
});

/** Projects — currently hidden (see FEATURES in src/site.ts). */
const projects = defineCollection({
  loader: file('src/data/projects.json'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    description: z.array(z.string()).default([]),
    image: optStr,
    area: reference('research'),
    members: z.array(reference('members')).default([]),
    status: z.enum(['active', 'completed']).default('active'),
    featured: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { members, research, projects, publications, news };
