// Home page video, "From the lab floor" items and gallery photos,
// edited in the Studio under "Videos & gallery".
import { sanity, img, opt } from './sanity';

type Doc = Record<string, any>;

const doc = await sanity.fetch<Doc | null>(`*[_id == "mediaSettings"][0]{
  ...,
  hero{ ..., "video": video.asset->url },
  showcase[]{ ..., "video": video.asset->url, "research": research->slug.current }
}`);
if (!doc) throw new Error('Sanity: "Videos & gallery" (mediaSettings) has not been published.');

export interface ShowcaseItem {
  id: string;
  title: string;
  caption?: string;
  video?: string;
  poster?: string;
  image?: string;
  orientation: 'landscape' | 'portrait';
  research?: string;
}

const media = {
  hero: {
    video: opt<string>(doc.hero?.video) ?? '',
    poster: img(doc.hero?.poster, 1920) ?? '',
    label: doc.hero?.label ?? '',
    caption: doc.hero?.caption ?? '',
  },
  showcase: {
    eyebrow: doc.showcaseEyebrow ?? '',
    title: doc.showcaseTitle ?? '',
    lead: doc.showcaseLead ?? '',
    items: (doc.showcase ?? []).map((it: Doc): ShowcaseItem => ({
      id: it._key,
      title: it.title,
      caption: opt(it.caption),
      video: opt(it.video),
      poster: img(it.poster, 1600),
      image: img(it.image, 1600),
      orientation: it.orientation === 'portrait' ? 'portrait' : 'landscape',
      research: opt(it.research),
    })),
  },
  gallery: (doc.gallery ?? []).map((g: Doc) => img(g, 2000)).filter(Boolean) as string[],
};

export default media;
