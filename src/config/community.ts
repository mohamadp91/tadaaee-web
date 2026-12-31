/** Backend limits (community.routes.ts) and the cookie it uses to recognise a browser's vote. */
export const VOTER_COOKIE_NAME = 'tadaee_voter'
export const COMMENT_NAME_MAX = 60
export const COMMENT_BODY_MAX = 2000
export const COMMENTS_PAGE_SIZE = 20
export const RATING_SCORES = [1, 2, 3, 4, 5] as const
export const COMMUNITY_REVALIDATE_SECONDS = 300
