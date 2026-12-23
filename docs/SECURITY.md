# Security notes and checklist

## What is already built and tested
| Area | How |
| --- | --- |
| Passwords | bcrypt hashes (cost 12). The hash column is never returned by any query |
| Sessions | JWT in an **httpOnly, SameSite=Strict** cookie, so JavaScript on the page can never read it. 8 h expiry. Logout and password change invalidate old tokens server-side (`tokenVersion`) |
| Brute force | Login rate limit (10 failed / 15 min / IP) **and** account lockout (5 wrong → 15 min). Identical error for unknown email vs wrong password |
| CSRF | SameSite=Strict + required `X-Requested-With` header on state-changing requests + CORS allow-list |
| NoSQL injection | `$`-operators and dotted keys stripped from body / query / params; Zod schema validation; search text is regex-escaped |
| XSS | HTML tags stripped from text fields on save; React escapes output; Helmet CSP headers |
| Headers / CORS | Helmet defaults, `x-powered-by` removed, CORS only for `CLIENT_ORIGIN` |
| Uploads | MIME allow-list **plus** magic-byte check, size limit, random UUID filenames (never the user's), files outside the allowed folders are not served, path-traversal blocked, orphan files removed on errors |
| Secrets | Only in `server/.env` (git-ignored). Server refuses to start without a strong `JWT_SECRET` |
| Privacy | The `visits` collection has **no IP field** by design (only a hash slot, device class and referrer hostname). A TTL index auto-deletes visits after `VISIT_RETENTION_DAYS` (tested). The tracker that writes visits arrives in Phase 7. Feedback `email` is hidden from default queries (tested) |
| Seed admin | Password read from `.env` only at seed time, hashed, never logged. Remove it from `.env` afterwards |

All of the above is covered by `npm test` in `server/` (28 tests).

> **Changing retention later:** MongoDB will not let a TTL index change silently. If you edit `VISIT_RETENTION_DAYS` after the first run, drop the old index in Compass (`visits` → Indexes → `createdAt_1` → delete) and restart the server.

## Before you put this on the internet (not needed for local development)
- [ ] Serve everything over **HTTPS** and set `NODE_ENV=production` (turns on `Secure` cookies)
- [ ] Set `TRUST_PROXY=true` if behind a reverse proxy (Nginx, Cloudflare, …) so rate limits see real IPs
- [ ] Set `CLIENT_ORIGIN` to your real domain only
- [ ] If the site and API are on **different domains**, cookies need `SameSite=None; Secure` (code change in `middleware/auth.js`). Easiest: serve both under one domain
- [ ] Generate a **new** `JWT_SECRET` for production; never reuse the dev one
- [ ] Enable MongoDB **authentication** and bind it to localhost / a private network; never expose port 27017
- [ ] Move `uploads/` to persistent storage (a mounted disk or S3-compatible bucket); containers and many hosts wipe local disks
- [ ] Schedule regular `mongodump` backups and test a restore
- [ ] Run `npm audit` periodically and update dependencies
- [ ] Keep your laptop's Windows firewall on; do not port-forward 5000 or 27017

## Not built yet (planned)
Public-form spam protection (honeypot + rate limit, Phase 6), email notifications with Nodemailer (Phase 6), analytics privacy notice (Phase 7), DB backup UI and error-log viewer (Phase 9), and the Gemini chatbot (key stays server-side only).
