# Tagihin: Frontend implementation notes

Reusable patterns and deliberate deviations from the frontend kit, recorded as each P0 unit lands.

- **1a. Theme, fonts, locale:** A starter that already includes Tailwind still needs the target theme tokens, fonts, and base interaction rules applied explicitly; existing utility classes keep their old palette until their owning screen unit migrates them to semantic tokens. Target theme tokens live only in `src/app/globals.css`, font variables come from `next/font/google` in the root layout, and base CSS owns focus outlines, pointer affordances, and reduced-motion fallbacks globally.
- **1b. Configuration:** Validate explicit server URLs at request time. Keep the browser origin separate from the Nest base URL, append `/api` exactly once, and report invalid setting names without echoing their values.
- **2a. Response boundary:** Validate the wire envelope before reading `data`; a successful `null` or empty page is distinct from HTTP, protocol, and connection failures. Keep thin adapters around existing callers while migrating them to typed reads.
- **2b. BFF:** Match method and full route before any upstream call. Public invoice tokens and private session cookies travel separately. Do not forward request IP headers until ingress is verified; with Nest `TRUST_PROXY_HOPS=0`, callers behind the proxy share a throttle bucket.
- **3a. Sign-in and expiry:** Share one allowlisted `returnTo` validator across the login page, form and server redirect, and fail closed to `/`. Treat expired-session cleanup as an idempotent, verified same-origin POST before any new sign-in rather than a cookie mutation during render. Return to the page, never replay the failed write.
- **3b. Local sign-out:** Local sign-out clears only the matching host-only session cookie and never calls Nest's `logout-all`; it is idempotent and reports failure without claiming global revocation. Local sign-out and global revocation are different actions.
