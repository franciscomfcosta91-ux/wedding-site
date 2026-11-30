# Backups, portability and recovery

All content and configuration are files in Git, so the repository **is** the backup of articles, products, affiliate links, redirects, settings and history (every commit is a revision).

## Recommended routine

- GitHub keeps the full history. Once a month, also keep an off-platform copy:
  ```bash
  git clone --mirror https://github.com/franciscomfcosta91-ux/wedding-site.git
  ```
- Images in `public/images/` are in the repository too. Keep your original high-resolution photos separately.
- Write down (privately) which accounts hold the external configuration: Vercel, domain registrar, AdSense, Analytics, Search Console, Amazon, Booking.com, Gumroad.

## Recovery

1. **Site down or Vercel project lost**: import the repository into Vercel again, set `NEXT_PUBLIC_SITE_URL`, re-add the domain, redeploy.
2. **Bad change published**: Vercel → Deployments → "Promote" the previous deployment (instant rollback), then revert the commit in Git.
3. **Deleted content**: restore the file from Git history (`git log -- content/...` then `git checkout <commit> -- <file>`).
4. **Domain**: point DNS back to Vercel using the records Vercel shows.

## Moving elsewhere

Any static host or Node.js host works (`npm run build`, then `npm start`, or deploy the build output). Content is plain Markdown/YAML and portable to any CMS.
