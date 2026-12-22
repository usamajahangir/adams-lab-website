import { defineArrayMember, defineField, defineType } from 'sanity'
import { PlayIcon } from '@sanity/icons/Play'

const videoFile = (description?: string) =>
  defineField({
    name: 'video',
    description: description ?? 'An MP4 file. Keep it short and under about 20 MB so pages load quickly.',
    type: 'file',
    options: { accept: 'video/mp4,video/webm' },
  })

/** Singleton: home page video, "From the lab floor" videos and the photo gallery. */
export const mediaSettings = defineType({
  name: 'mediaSettings',
  title: 'Videos & gallery',
  type: 'document',
  icon: PlayIcon,
  groups: [
    { name: 'hero', title: 'Home page video', default: true },
    { name: 'showcase', title: 'Lab videos' },
    { name: 'gallery', title: 'Photo gallery' },
  ],
  fields: [
    defineField({
      name: 'hero',
      title: 'Home page background video',
      type: 'object',
      group: 'hero',
      fields: [
        videoFile(),
        defineField({ name: 'poster', description: 'Still image shown while the video loads.', type: 'image' }),
        defineField({ name: 'label', type: 'string' }),
        defineField({ name: 'caption', type: 'string' }),
      ],
    }),
    defineField({ name: 'showcaseEyebrow', title: 'Section label', type: 'string', group: 'showcase', initialValue: 'Lab in motion' }),
    defineField({ name: 'showcaseTitle', title: 'Section title', type: 'string', group: 'showcase', initialValue: 'From the lab floor' }),
    defineField({ name: 'showcaseLead', title: 'Section intro', description: 'Optional.', type: 'text', rows: 2, group: 'showcase' }),
    defineField({
      name: 'showcase',
      title: 'Videos & photos',
      description: 'The "From the lab floor" section on the home page. Videos also appear on the Gallery page. Drag to reorder.',
      type: 'array',
      group: 'showcase',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'showcaseItem',
          icon: PlayIcon,
          fields: [
            defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
            defineField({ name: 'caption', type: 'string' }),
            videoFile('An MP4 file. Leave empty to show a photo instead. Keep videos short and under about 20 MB.'),
            defineField({ name: 'poster', description: 'Still image shown while the video loads.', type: 'image', hidden: ({ parent }) => !parent?.video }),
            defineField({ name: 'image', title: 'Photo', description: 'Shown when there is no video.', type: 'image', options: { hotspot: true }, hidden: ({ parent }) => Boolean(parent?.video) }),
            defineField({
              name: 'orientation',
              type: 'string',
              options: { list: [{ title: 'Landscape', value: 'landscape' }, { title: 'Portrait (phone video)', value: 'portrait' }], layout: 'radio', direction: 'horizontal' },
              initialValue: 'landscape',
            }),
            defineField({
              name: 'research',
              title: 'Research area',
              description: 'Optional. Also shows the video on that research page.',
              type: 'reference',
              to: [{ type: 'researchArea' }],
            }),
          ],
          preview: {
            select: { title: 'title', subtitle: 'caption', poster: 'poster', image: 'image' },
            prepare: ({ title, subtitle, poster, image }) => ({ title, subtitle, media: poster ?? image }),
          },
        }),
      ],
    }),
    defineField({
      name: 'gallery',
      title: 'Lab photos',
      description: 'General lab photos for the Gallery page. Research area photos are added there automatically.',
      type: 'array',
      group: 'gallery',
      of: [defineArrayMember({ type: 'image', options: { hotspot: true } })],
      options: { layout: 'grid' },
    }),
  ],
  preview: { prepare: () => ({ title: 'Videos & gallery' }) },
})
