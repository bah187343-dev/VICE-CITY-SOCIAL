VICE CITY — DETAIL PAGES I18N PATCH (FR / RU / EN / ES)

This patch updates these three detailed routes only:
- communities/[communityId]
- events/[eventId]
- marketplace/[listingId]

It preserves Supabase queries, user-generated content, routes, actions and CSS.
User-generated names, descriptions, messages and listing/event content remain in their original language.

Run INSTALL-I18N-DETAILS.ps1 from the VICE-CITY-REBUILD project root.
Then run pnpm typecheck and pnpm lint.
