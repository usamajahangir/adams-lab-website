import { defineField, defineType } from 'sanity'
import { CogIcon } from '@sanity/icons/Cog'

/** Singleton: lab name, home page text and contact details. */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Lab info & contact',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'lab', title: 'Lab', default: true },
    { name: 'contact', title: 'Contact' },
  ],
  fields: [
    defineField({ name: 'name', title: 'Short name', type: 'string', group: 'lab', validation: (rule) => rule.required() }),
    defineField({ name: 'fullName', title: 'Full name', type: 'string', group: 'lab', validation: (rule) => rule.required() }),
    defineField({ name: 'tagline', description: 'Shown in the home page header, e.g. "Innovate. Collaborate. Advance."', type: 'string', group: 'lab' }),
    defineField({ name: 'focus', title: 'Research focus', description: 'The "Research Focus" paragraph on the home page. Also used as the site description in search results.', type: 'text', rows: 4, group: 'lab', validation: (rule) => rule.required() }),
    defineField({ name: 'contactHeading', title: 'Heading', type: 'string', group: 'contact', initialValue: 'Contact Us' }),
    defineField({ name: 'contactLead', title: 'Intro line', type: 'string', group: 'contact' }),
    defineField({ name: 'labName', title: 'Lab name in footer', type: 'string', group: 'contact' }),
    defineField({ name: 'university', type: 'string', group: 'contact' }),
    defineField({ name: 'building', type: 'string', group: 'contact' }),
    defineField({ name: 'address', type: 'string', group: 'contact' }),
    defineField({ name: 'email', description: 'Contact form messages go to this address.', type: 'string', group: 'contact', validation: (rule) => rule.required().email() }),
    defineField({ name: 'mapUrl', title: 'Map link', type: 'url', group: 'contact' }),
    defineField({ name: 'note', title: 'Note for prospective students', description: 'Optional. Shown on the Contact page.', type: 'text', rows: 3, group: 'contact' }),
  ],
  preview: { prepare: () => ({ title: 'Lab info & contact' }) },
})
