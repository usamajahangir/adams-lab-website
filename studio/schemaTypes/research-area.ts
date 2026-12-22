import { defineArrayMember, defineField, defineType } from 'sanity'
import { BulbOutlineIcon } from '@sanity/icons/BulbOutline'

export const researchArea = defineType({
  name: 'researchArea',
  title: 'Research area',
  type: 'document',
  icon: BulbOutlineIcon,
  fields: [
    defineField({ name: 'title', description: 'Full title shown on the research page.', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'slug',
      title: 'Web address',
      description: 'Used for the page address, e.g. /research/metal-am. Changing it breaks existing links.',
      type: 'slug',
      options: { source: 'title', maxLength: 60 },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'cardTitle', title: 'Home page title', description: 'Optional shorter title for the home page card.', type: 'string' }),
    defineField({ name: 'short', title: 'Short name', description: 'Used in menus and labels, e.g. "Metal Additive Manufacturing".', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'summary', description: 'One or two sentences for the home page and research overview.', type: 'text', rows: 3, validation: (rule) => rule.required() }),
    defineField({
      name: 'description',
      description: 'Paragraphs shown on the research page.',
      type: 'array',
      of: [defineArrayMember({ type: 'text', rows: 5 })],
    }),
    defineField({ name: 'image', title: 'Main image', type: 'image', options: { hotspot: true }, validation: (rule) => rule.required() }),
    defineField({
      name: 'gallery',
      title: 'Photo gallery',
      description: 'Drag to reorder.',
      type: 'array',
      of: [defineArrayMember({ type: 'image', options: { hotspot: true } })],
      options: { layout: 'grid' },
    }),
    defineField({
      name: 'capabilities',
      description: 'Equipment and methods listed in the "Capabilities" box.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({ name: 'order', description: 'Position on the site: 1 comes first.', type: 'number', validation: (rule) => rule.required() }),
  ],
  orderings: [{ title: 'Site order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'short', subtitle: 'title', media: 'image' } },
})
