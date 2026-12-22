import { member } from './member'
import { researchArea } from './research-area'
import { publication } from './publication'
import { event } from './event'
import { siteSettings } from './site-settings'
import { mediaSettings } from './media-settings'

export const schemaTypes = [siteSettings, mediaSettings, member, researchArea, publication, event]

/** One-of-a-kind documents, edited from fixed sidebar items. */
export const SINGLETONS = ['siteSettings', 'mediaSettings']
