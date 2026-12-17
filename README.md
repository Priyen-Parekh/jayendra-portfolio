# NorthBridge Consultancy website

The website for NorthBridge Consultancy, a recruitment consultancy, at **https://northbridge.fit**.

> Great connections. Greater futures.

It is a fast, static website with no database, no user accounts and no file uploads. Every inquiry
form prepares an email that the visitor reviews and sends from their own email application:

| Who | Address | Used for |
| --- | --- | --- |
| Employers | `client@northbridge.fit` | Hiring requirements, business inquiries, partnerships |
| Candidates | `career@northbridge.fit` | Resumes, career inquiries, job applications |

Both addresses are set in one place: `src/content/data/site.json`.

## Quick start

Requirements: [Node.js](https://nodejs.org) 22 or newer (24 recommended, see `.nvmrc`).

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:4321. Pages reload as you edit.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Type-check, then build the production site into `dist/` |
| `npm run build:fast` | Build without the type check |
| `npm run preview` | Serve the built `dist/` folder locally |
| `npm run check` | Type-check Astro and TypeScript files |
| `npm run test:email` | Unit tests for the email builder (routing, encoding, header-injection protection) |
| `npm run test:links` | Checks every internal link and `#anchor` in `dist/` (run a build first) |
| `npm run brand:assets` | Regenerates favicons, app icons and the social preview image |

## How the inquiry system works

1. The visitor fills in a short, step-by-step form (hiring brief, career inquiry, general message, or the service guide).
2. The answers are checked in the browser and shown on a review step, with the full email text.
3. **Prepare … Email** opens the visitor's email application with the recipient, subject and body filled in.
   The page then shows: *"Your email draft is ready. Please review it in your email application, attach any
   relevant documents, and send it to our team."* It never claims that anything was sent.
4. **Copy Email Content** and **Copy** address buttons are always available for people who use webmail or
   whose device has no email application configured.
5. Very long inquiries (over about 1,900 characters when encoded) are copied to the clipboard first and the email
   opens with a short placeholder, because some email applications cut long links off.

Nothing typed into a form is sent to the server, saved in cookies, local storage or any other browser storage.
Recipients are fixed in configuration, line breaks are removed from single-line fields and subjects, control
characters are stripped and every value is URL-encoded (`src/scripts/email.ts`).

## Project structure

```
src/
  content/
    data/            Editable content: site details, services, industries, jobs, FAQs, process, trust
    insights/        Articles, one Markdown file each
  components/        Page sections, forms, tools and UI pieces
    home/            Homepage sections (also reused on inner pages)
    forms/           Inquiry form frame, steps and fields
    tools/           Service guide and career readiness checklist
  layouts/           Page shell (header, footer, SEO tags) and legal page layout
  pages/             One file per route; [slug] files generate service, industry and article pages
  scripts/           Browser scripts: navigation, tabs, forms, email builder, FAQ finder
  styles/global.css  Design tokens and shared styles
  lib/data.ts        Loads and validates the content files
public/              Favicons, icons, logo files and the social preview image
docs/                Content, deployment, brand and testing documentation
scripts/             Test and asset scripts
vercel.json          Hosting configuration and security headers
```

## Documentation

- [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md): add jobs, articles, industries and testimonials; publish hidden services; update contact details
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): GitHub, Vercel and the northbridge.fit domain, without disturbing email DNS records
- [docs/BRAND.md](docs/BRAND.md): logo, colours, typography, illustration and voice
- [docs/TESTING-REPORT.md](docs/TESTING-REPORT.md): what was tested, how, and what still needs checking

## Decisions and assumptions to confirm

These were made deliberately and are easy to change. Please review them before launch.

- **Services.** Only services shown on the previous NorthBridge site are published: Permanent Recruitment,
  Specialized Hiring and Recruitment Process Support. Volume Hiring, Contract Staffing and Executive Search are
  fully written but switched off (`"published": false` in `services.json`). Publish them only if NorthBridge offers them.
- **Industries.** Nine industries are published. Healthcare is written but switched off until confirmed.
- **Candidate fees.** The FAQ "Do you charge candidates a fee?" is written but unpublished. Confirm the policy, then publish it.
- **No vacancies are listed.** `jobs.json` is empty, so the site shows the "no advertised openings" message and
  outputs no JobPosting data. Add only genuine, current vacancies.
- **No testimonials, statistics, client logos, case studies or team profiles.** The trust section stays hidden until
  approved content is added. Achievements from the previous website appeared to belong to an individual, so they
  are not attributed to NorthBridge.
- **No phone number, address, office location or social links** are shown, because none were confirmed for the
  business. Fields for them exist in `site.json`.
- **Legal pages are drafts.** The privacy policy and terms describe how the website actually works, but have not been
  reviewed by a lawyer. A notice says so until `legal.reviewedByCounsel` is set to `true`.
- **Photography.** The site uses original architectural line illustrations instead of stock photos. See the brand guide
  for how to add licensed photography later.
- **Google Ads tag.** Every page loads the Google tag `GTM-TJ8PGTB9` (`googleTagId` in `site.json`). It sets advertising
  cookies, which the privacy policy describes, and is set up not to collect what visitors type. Finished inquiries are
  reported to the Google Ads conversions "Employer enquiry" and "Candidate enquiry" (`googleAdsConversions` in
  `site.json`). There is no cookie consent banner; add one before advertising in places that require consent, such as
  the EU and UK. No separate analytics are installed.