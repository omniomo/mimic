import { localeInPath } from '../i18n'

/** Where public/ files (sounds, avatars) are: the site's root, also when the app runs at /ja/ or another language's address. */
export const PUBLIC_BASE = localeInPath() ? `${import.meta.env.BASE_URL}../` : import.meta.env.BASE_URL
