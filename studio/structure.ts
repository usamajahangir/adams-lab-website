import type { StructureResolver } from 'sanity/structure'
import { CogIcon } from '@sanity/icons/Cog'
import { PlayIcon } from '@sanity/icons/Play'
import { UserIcon } from '@sanity/icons/User'
import { UsersIcon } from '@sanity/icons/Users'
import { GROUPS } from './schemaTypes/member'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('ADaMS Lab website')
    .items([
      S.listItem().title('Lab info & contact').icon(CogIcon).id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Lab info & contact')),
      S.listItem().title('Videos & gallery').icon(PlayIcon).id('mediaSettings')
        .child(S.document().schemaType('mediaSettings').documentId('mediaSettings').title('Videos & gallery')),
      S.divider(),
      S.listItem().title('Team').icon(UsersIcon).child(
        S.list().title('Team').items([
          S.listItem().title('Current members').icon(UserIcon).child(
            S.documentList().title('Current members').schemaType('member')
              .filter('_type == "member" && status != "alumni"')
              .defaultOrdering([{ field: 'order', direction: 'asc' }, { field: 'name', direction: 'asc' }]),
          ),
          S.listItem().title('Alumni').icon(UserIcon).child(
            S.documentList().title('Alumni').schemaType('member')
              .filter('_type == "member" && status == "alumni"')
              .defaultOrdering([{ field: 'name', direction: 'asc' }]),
          ),
          S.divider(),
          ...GROUPS.map((g) =>
            S.listItem().title(g.title).child(
              S.documentList().title(g.title).schemaType('member')
                .filter('_type == "member" && group == $group').params({ group: g.value })
                .defaultOrdering([{ field: 'name', direction: 'asc' }]),
            ),
          ),
          S.divider(),
          S.documentTypeListItem('member').title('Everyone'),
        ]),
      ),
      S.documentTypeListItem('researchArea').title('Research areas'),
      S.documentTypeListItem('event').title('Events & news'),
      S.documentTypeListItem('publication').title('Publications'),
    ])
