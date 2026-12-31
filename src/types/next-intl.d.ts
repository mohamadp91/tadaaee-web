import type about from '@messages/fa/about.json'
import type adminCommon from '@messages/fa/adminCommon.json'
import type adminAuthors from '@messages/fa/adminAuthors.json'
import type adminTaxonomy from '@messages/fa/adminTaxonomy.json'
import type adminLogin from '@messages/fa/adminLogin.json'
import type adminEditor from '@messages/fa/adminEditor.json'
import type adminPosts from '@messages/fa/adminPosts.json'
import type adminProfile from '@messages/fa/adminProfile.json'
import type adminReviews from '@messages/fa/adminReviews.json'
import type adminSettings from '@messages/fa/adminSettings.json'
import type adminUsers from '@messages/fa/adminUsers.json'
import type author from '@messages/fa/author.json'
import type common from '@messages/fa/common.json'
import type errors from '@messages/fa/errors.json'
import type footer from '@messages/fa/footer.json'
import type landing from '@messages/fa/landing.json'
import type list from '@messages/fa/list.json'
import type media from '@messages/fa/media.json'
import type nav from '@messages/fa/nav.json'
import type post from '@messages/fa/post.json'
import type postTypes from '@messages/fa/postTypes.json'
import type reviews from '@messages/fa/reviews.json'
import type roshna from '@messages/fa/roshna.json'
import type search from '@messages/fa/search.json'
import type seo from '@messages/fa/seo.json'
import type validation from '@messages/fa/validation.json'
declare module 'next-intl' {
  interface AppConfig {
    Locale: 'fa'
    Messages: {
      common: typeof common
      errors: typeof errors
      validation: typeof validation
      postTypes: typeof postTypes
      nav: typeof nav
      landing: typeof landing
      list: typeof list
      post: typeof post
      reviews: typeof reviews
      search: typeof search
      about: typeof about
      author: typeof author
      roshna: typeof roshna
      footer: typeof footer
      seo: typeof seo
      media: typeof media
      adminCommon: typeof adminCommon
      adminLogin: typeof adminLogin
      adminUsers: typeof adminUsers
      adminProfile: typeof adminProfile
      adminPosts: typeof adminPosts
      adminEditor: typeof adminEditor
      adminReviews: typeof adminReviews
      adminSettings: typeof adminSettings
      adminAuthors: typeof adminAuthors
      adminTaxonomy: typeof adminTaxonomy
    }
  }
}
