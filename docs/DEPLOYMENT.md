# Deployment guide: GitHub, Vercel and northbridge.fit

The site is a static Astro build. Vercel builds it from GitHub on every commit and serves it on its global network.
There is no server, database or environment variable to set up.

> **Email comes first.** `client@northbridge.fit` and `career@northbridge.fit` must keep working throughout. This guide
> only adds or changes the records that point the **website** at Vercel. Do not change MX, SPF, DKIM or DMARC records,
> and do not move the domain's nameservers, unless you have a specific reason and have copied every email record first.

## 1. Put the code on GitHub

1. Create a new **private** repository on GitHub, e.g. `northbridge-website`. Don't add a README or licence there.
2. In the project folder:

   ```bash
   git init -b main
   ```

   ```bash
   git add -A && git commit -m "NorthBridge Consultancy website"
   ```

   ```bash
   git remote add origin https://github.com/<your-account>/northbridge-website.git
   ```

   ```bash
   git push -u origin main
   ```

`.gitignore` already excludes `node_modules/`, `dist/`, `.astro/` and `.vercel/`.

## 2. Create the Vercel project

1. Sign in at https://vercel.com and choose **Add New… → Project**.
2. Import the GitHub repository. Vercel detects **Astro**. The settings in `vercel.json` apply automatically:
   - Build command: `npm run build` (type-checks, then builds)
   - Output directory: `dist`
   - Clean URLs (`/about`, not `/about.html`) and no trailing slashes
3. Node.js version: 22.x or newer. The project is developed on Node 24 (see `.nvmrc`). If the build log shows a
   different major version causing trouble, set it under **Settings → Build and Deployment → Node.js Version**.
4. No environment variables are needed. Click **Deploy**.
5. Open the `*.vercel.app` preview address and check the site before connecting the domain (see section 5).

Every later push to `main` deploys to production. Pushes to other branches and pull requests get their own preview
address, which is a safe way to review content changes.

## 3. Connect northbridge.fit

1. In the Vercel project: **Settings → Domains → Add**, enter `northbridge.fit`.
2. Add `www.northbridge.fit` too, and choose **redirect to northbridge.fit**. The site's canonical address is the bare
   domain, without `www`.
3. Vercel lists the DNS records it needs. **Copy the exact values shown in your Vercel dashboard.** They usually look
   like this:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | `@` | the IP address Vercel shows (commonly `76.76.21.21`) |
   | CNAME | `www` | the target Vercel shows (e.g. `cname.vercel-dns.com` or a project-specific `…vercel-dns…` name) |

## 4. Change DNS at the current DNS provider

Make the change wherever northbridge.fit's DNS is managed today (the registrar, Cloudflare, or the email or hosting
provider). **Keep using that provider.** Changing nameservers to Vercel would require recreating every email record.

1. **Write down every existing record first** (a screenshot is fine), so anything can be put back.
2. Find the records for the **website only**:
   - `@` (or `northbridge.fit`): A and AAAA records pointing at the old website host.
   - `www`: a CNAME or A record.
3. Replace the `@` A record with Vercel's value. Delete any `@` **AAAA** record that points at the old host; it would
   send some visitors to the old site.
4. Replace the `www` record with Vercel's CNAME.
5. **Do not touch:**
   - **MX** records (they deliver email),
   - **TXT** records starting `v=spf1` (SPF),
   - TXT or CNAME records with names like `selector._domainkey`, `google._domainkey`, `s1._domainkey` (DKIM),
   - the TXT record at `_dmarc` (DMARC),
   - `mail`, `autodiscover`, `smtp`, `imap` or other mail-related records,
   - any TXT verification records for Google, Microsoft or other services.
6. If there is a **CAA** record, make sure it allows Let's Encrypt (`0 issue "letsencrypt.org"`), or Vercel cannot issue
   the HTTPS certificate.
7. If DNS is on **Cloudflare**, set the `@` and `www` records to **DNS only** (grey cloud), not proxied.

DNS changes usually take effect within minutes, sometimes up to a few hours. Vercel shows **Valid Configuration** and
issues the HTTPS certificate automatically.

### If the old host also handles email

Some hosting plans put the website and email on the same server. That's fine: you are only changing the `@` and `www`
web records. Records such as `mail.northbridge.fit` and the MX records continue to point at the email server.
After the switch, cancel only the website part of the old plan, never the email part.

## 5. Check the live site

Right after the domain is active:

- [ ] Send a test email to `client@northbridge.fit` and to `career@northbridge.fit` from an outside address and confirm both arrive.
- [ ] Reply from both addresses and confirm the replies are not marked as spam (SPF, DKIM and DMARC are unchanged, so they should behave as before).
- [ ] `https://northbridge.fit` loads with a valid padlock; `http://` and `www.` both redirect to it.
- [ ] `/about`, `/services/permanent-recruitment` and `/insights` load; `/about/` and `/about.html` redirect or resolve to `/about`.
- [ ] A made-up address such as `/does-not-exist` shows the custom "This bridge doesn't reach anywhere" page.
- [ ] `/sitemap.xml` and `/robots.txt` load.
- [ ] On a phone and a computer: Hire Talent, Submit Resume and Contact each open a prepared email in the email application.
- [ ] Check the response headers at https://securityheaders.com (they come from `vercel.json`).
- [ ] Paste a page into https://search.google.com/test/rich-results to check the structured data.

Then, in **Google Search Console**, add the domain property `northbridge.fit` (it verifies with a TXT record; adding
a TXT record does not affect email) and submit `https://northbridge.fit/sitemap.xml`. Bing Webmaster Tools can import
the property from Search Console.

## 6. Security headers and HSTS

`vercel.json` sends a strict Content-Security-Policy (only the site's own files, plus the Google domains its Google Ads tag needs),
`X-Frame-Options: DENY`, `nosniff`, a privacy-friendly referrer policy, a permissions policy that disables camera,
microphone and location, and HSTS for one year.

HSTS deliberately **does not** include subdomains or preload, so a subdomain that still runs over plain HTTP (for
example on an email or hosting provider) is not broken. Once every subdomain is confirmed to support HTTPS you can
add `includeSubDomains`.

The Google tag's short inline script is allowed by its `sha256` value in `script-src`. If you edit that script in
`src/layouts/BaseLayout.astro`, the value must change too. `npm run test:links` fails and prints the new value if they differ.
That script also sends Google an empty `user_data` value. This stops the tag from picking up email addresses typed in the
forms, which Google Ads can switch on from its own settings ("enhanced conversions"). The privacy policy depends on it.

Google's country domains must be listed one by one; `google.com` and `google.co.in` are included.

If you later add analytics, a chat widget, embedded video or a form service, its domains must be added to the
Content-Security-Policy in `vercel.json`, or the browser will block it. Update the privacy policy at the same time.

## 7. Redirects

`vercel.json` redirects a few likely old or guessed addresses: `/jobs` → `/careers`, `/apply` → `/submit-resume`,
`/hire` → `/hire-talent`, `/privacy` → `/privacy-policy`. If the previous website had other page addresses that people
or search engines still use, add them to the `redirects` list in the same format.

## 8. Rolling back

Every deployment is kept. In Vercel, **Deployments → choose an earlier one → Promote to Production** restores it
in seconds. To undo the domain switch, put the old `@` and `www` values back from the notes you made in step 4.1.

## Deploying without GitHub (optional)

With the Vercel CLI installed (`npm i -g vercel`), run `vercel` in the project folder for a preview, and
`vercel --prod` for production. Connecting GitHub is still recommended so every change is tracked and reversible.
