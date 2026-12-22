import { defineField, defineType } from 'sanity'
import { CalendarIcon } from '@sanity/icons/Calendar'

export const event = defineType({
  name: 'event',
  title: 'Event / news',
  type: 'document',
  icon: CalendarIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'kind',
      type: 'string',
      options: {
        list: [
          { title: 'Event', value: 'event' },
          { title: 'News', value: 'news' },
          { title: 'Award', value: 'award' },
          { title: 'Paper', value: 'paper' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'event',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'date', title: 'Start date', type: 'date', validation: (rule) => rule.required() }),
    defineField({
      name: 'endDate',
      description: 'Optional, for events that run over several days.',
      type: 'date',
      validation: (rule) =>
        rule.custom((end, ctx) => {
          const start = (ctx.document as { date?: string } | undefined)?.date
          return !end || !start || end >= start ? true : 'End date must be on or after the start date'
        }),
    }),
    defineField({
      name: 'dateLabel',
      title: 'Date as shown',
      description: 'Optional. Exactly how the date should read, e.g. "June 15th – 17th 2026". Leave empty to format it automatically.',
      type: 'string',
    }),
    defineField({ name: 'summary', type: 'text', rows: 3 }),
    defineField({ name: 'location', type: 'string' }),
    defineField({ name: 'link', title: 'Website link', type: 'url' }),
    defineField({ name: 'image', type: 'image', options: { hotspot: true } }),
  ],
  orderings: [{ title: 'Newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'date', media: 'image' } },
})
