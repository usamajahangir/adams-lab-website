# ADaMS Lab Website

Website of the **Additive Design and Manufacturing Systems (ADaMS) Lab**, University of Alberta.
Built with [Astro](https://astro.build) + Tailwind CSS. Content is edited in [Sanity](https://www.sanity.io)
and baked into a static site at build time.

```
studio/   Sanity Studio: the editing app (hosted at https://adams-lab.sanity.studio)
src/      Astro website: reads published content from Sanity when it builds
```

## Editing content (no code needed)

1. Open **https://adams-lab.sanity.studio** and sign in.
2. Edit a team member, research area, event, publication, *Lab info & contact* or *Videos & gallery*.
3. Click **Publish**. The site rebuilds and the change is live in about 2 minutes.

Drafts are private until published. Every document keeps a full history (⋯ → *Review changes*), so
mistakes can be restored. Editors are invited at [sanity.io/manage](https://www.sanity.io/manage) → project
*ADaMS Lab Website* → *Members* (give content editors the **Editor** role).

What lives where in the Studio:

| Studio item | On the site |
|---|---|
| Lab info & contact | Lab name, tagline, research-focus text, footer and Contact page details |
| Videos & gallery | Home page background video, "From the lab floor" videos/photos, Gallery photos |
| Team | Team page and profile pages (`/team/<web address>`), current members and alumni |
| Research areas | Home page cards and `/research/<web address>` pages |
| Events & news | Events on the home page |
| Publications | Publications page and each tagged member's profile |

Tagging lab members on a publication makes it appear on their profile page automatically.

## Run locally (developers)

```bash
npm install
npm run dev            # website at http://localhost:4321 (reads published Sanity content)
npm run build          # production build into dist/

cd studio
npm install
npm run dev            # Studio at http://localhost:3333
npm run deploy         # publish Studio changes (schema/forms) to adams-lab.sanity.studio
```

Run `npx sanity login` in `studio/` once before deploying the Studio.
The website needs no token: the Sanity dataset is public and read-only from the site.

### Changing the forms

Fields are defined in `studio/schemaTypes/`. If you add a field, also map it in the matching
loader in `src/content.config.ts` (or `src/site.ts` / `src/lib/media.ts`) and add it to the Zod schema
there, then `npm run deploy` in `studio/`.

### Importing publications from OpenAlex

```bash
node --env-file=studio/.env.local scripts/import-openalex.mjs             # add new papers since 2018
node --env-file=studio/.env.local scripts/import-openalex.mjs --dry-run   # preview only
```

New papers are created in Sanity and lab members are tagged by matching author names to each member's
name and *Name spellings on papers*. Existing publications are never changed.
`studio/.env.local` must contain `SANITY_AUTH_TOKEN` (an Editor token from sanity.io/manage → API → Tokens).

### Original content

`studio/migrations/seed/` holds the JSON the site used before Sanity, and
`studio/migrations/import-json.mjs` is the script that imported it. Projects (currently hidden, see
`FEATURES` in `src/site.ts`) are still read from `src/data/projects.json`.

## Deploying

Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).
Publishing in the Studio triggers the same workflow through a Sanity webhook
(`repository_dispatch` event `sanity-publish`).

Enable Pages in **Settings → Pages → Source: GitHub Actions**. To serve on `adams-lab.ca`,
add `public/CNAME` containing `www.adams-lab.ca` and point the domain's DNS at GitHub Pages.

Old Wix URLs (`/team-1`, `/s-projects-basic`, …) redirect to the new pages (see `astro.config.mjs`).
