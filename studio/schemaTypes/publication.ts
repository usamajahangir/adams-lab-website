import { defineArrayMember, defineField, defineType } from 'sanity'
import { DocumentTextIcon } from '@sanity/icons/DocumentText'

export const publication = defineType({
  name: 'publication',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'authors',
      description: 'In the order printed on the paper. Type a name and press Enter.',
      type: 'array',
      of: [defineArrayMember({ type: 'string' })],
      validation: (rule) => rule.required().min(1),
    }),
    defineField({ name: 'venue', description: 'Journal or conference name.', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'year', type: 'number', validation: (rule) => rule.required().integer().min(1990).max(2100) }),
    defineField({ name: 'date', title: 'Publication date', description: 'Optional. Used to order papers within a year.', type: 'date' }),
    defineField({
      name: 'type',
      type: 'string',
      options: {
        list: [
          { title: 'Journal article', value: 'journal' },
          { title: 'Conference paper', value: 'conference' },
          { title: 'Preprint', value: 'preprint' },
          { title: 'Book chapter', value: 'book-chapter' },
          { title: 'Thesis', value: 'thesis' },
        ],
        layout: 'radio',
      },
      initialValue: 'journal',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'doi', title: 'DOI', description: 'Just the DOI, e.g. 10.1038/s41598-026-74369-8', type: 'string' }),
    defineField({ name: 'url', title: 'Link', description: 'Optional link if there is no DOI.', type: 'url' }),
    defineField({
      name: 'members',
      title: 'Lab members',
      description: 'Lab members who are authors. The paper appears on their profile pages.',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'member' }] })],
    }),
  ],
  orderings: [{ title: 'Newest first', name: 'yearDesc', by: [{ field: 'year', direction: 'desc' }, { field: 'date', direction: 'desc' }] }],
  preview: {
    select: { title: 'title', year: 'year', venue: 'venue' },
    prepare: ({ title, year, venue }) => ({ title, subtitle: [year, venue].filter(Boolean).join(' · ') }),
  },
})
