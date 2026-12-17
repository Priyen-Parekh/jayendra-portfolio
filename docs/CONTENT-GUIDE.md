# Content maintenance guide

This guide is for whoever keeps the NorthBridge website up to date. You don't need to know how to code.
Almost everything lives in plain text files:

| What | Where |
| --- | --- |
| Company details, email addresses, legal settings | `src/content/data/site.json` |
| Services | `src/content/data/services.json` |
| Industries | `src/content/data/industries.json` |
| Job openings | `src/content/data/jobs.json` |
| Career areas (shown when there are no openings) | `src/content/data/career-areas.json` |
| Frequently asked questions | `src/content/data/faqs.json` |
| The six process stages for each side | `src/content/data/process.json` |
| Testimonials | `src/content/data/testimonials.json` |
| Achievements, client logos, case studies, team | `src/content/data/trust.json` |
| Articles | `src/content/insights/*.md` |

## How changes go live

1. Edit the file (on GitHub you can click the pencil icon on any file).
2. Commit the change. Vercel rebuilds the site automatically and it is live in a minute or two.
3. If you made a mistake, such as a missing comma or a wrongly formatted date, the build stops and the live site
   stays as it was. Vercel's build log names the file and the field to fix.

To try changes on your own computer first, run `npm run dev` and open http://localhost:4321.

### JSON in two minutes

The `.json` files are lists and records:

```json
{
  "name": "Text goes in double quotes",
  "published": true,
  "useCases": ["First item", "Second item"]
}
```

- Every item except the last in a list or record is followed by a comma.
- `true`, `false`, `null` and numbers have no quotes.
- `null` means "not set". The website hides anything that is `null` or an empty list `[]`.
- Dates are always written `YYYY-MM-DD`, for example `2027-01-31`.
- Fields starting with `_help` are notes for editors and are ignored by the site.

## Contact details (`site.json`)

- **`emails.client`** and **`emails.career`** are the only two addresses the site uses. Every button, form and email
  link reads them from here.
- **`phone`** and **`address`**: leave as `null` until confirmed. When set, they appear in the footer of every page and in
  the search-engine data for the organization. Write the phone the way it should be displayed, e.g. `"+91 98xxx xxxxx"`.
- **`social`**: a list of profiles, e.g. `[{ "name": "LinkedIn", "url": "https://www.linkedin.com/company/…" }]`. A
  "Follow" column appears in the footer when the list is not empty. Add only accounts that belong to NorthBridge.
- **`foundingYear`**, **`serviceAreas`** (e.g. `["Mumbai", "Pune"]`) and **`languages`** are used only in search-engine data.
- **`googleTagId`**: the Google tag container used for Google Ads (`GTM-TJ8PGTB9`). It loads on every page of the built site, but
  not in local development. Set it to `null` to remove the tag, and update the privacy policy at the same time.
- **`googleAdsConversions`**: the `send_to` values of two Google Ads conversion actions, e.g. `"AW-123456789/AbC-dEf"`.
  `employer` is reported when a visitor finishes a form addressed to the client team and opens or copies the email;
  `candidate` does the same for the career team. Each counts once per page view. The site cannot tell whether the email is
  then sent. Leave as `null` to report nothing.
- **`legal.registeredName`**: the registered company name. When set, it is used in the copyright line.
- **`legal.reviewedByCounsel`**: set to `true` once a lawyer has reviewed the privacy policy and terms. This removes the
  "draft" notice on those pages. Update **`legal.lastUpdated`** whenever you change either page.

## Job openings (`jobs.json`)

The file is an empty list `[]` today, so the Careers page explains that there are no advertised openings and invites
candidates to share their resume. **Only add genuine, current vacancies.**

To add a job, put a record like this inside the square brackets:

```json
[
  {
    "id": "credit-manager-mumbai-2027-01",
    "published": true,
    "title": "Credit Manager",
    "hiringOrganization": null,
    "industry": "Banking and Financial Services",
    "location": { "city": "Mumbai", "region": "Maharashtra", "country": "IN" },
    "workArrangement": "On-site",
    "employmentType": "Full-time",
    "experience": "5 to 8 years",
    "salary": { "min": 1200000, "max": 1600000, "currency": "INR", "period": "YEAR" },
    "summary": "One or two sentences describing the role.",
    "responsibilities": ["Assess credit proposals for…", "…"],
    "requirements": ["Experience in…", "…"],
    "datePosted": "2027-01-05",
    "validThrough": "2027-02-05"
  }
]
```

- **`id`**: lowercase letters, numbers and hyphens. It appears in the email subject line candidates send, so keep it unique.
- **`hiringOrganization`**: `null` keeps the client confidential. Name the client only with their permission.
- **`workArrangement`**: `On-site`, `Hybrid` or `Remote`.
- **`employmentType`**: `Full-time`, `Part-time`, `Contract`, `Temporary` or `Internship`.
- **`salary`**: `null` to leave it out. `period` is `YEAR` or `MONTH`.
- **`validThrough`**: the closing date. After this date, the job is hidden in visitors' browsers straight away, and left
  out of the page and of Google's job data at the next build. **To remove it from the page code completely, trigger a
  rebuild** (any commit, or "Redeploy" in Vercel). A weekly redeploy keeps things tidy when jobs are listed.
- **`published`**: set to `false` to take a job down immediately without deleting it.

Each published job gets an **Apply by email** button that opens an email to `career@northbridge.fit` with the subject
`Job Application | <title> | <id>`, and Google job-posting data is added to the Careers page.

## Services (`services.json`)

Six services are written; three are published:

| Service | Published |
| --- | --- |
| Permanent Recruitment | yes |
| Specialized Hiring | yes |
| Recruitment Process Support | yes |
| Volume Hiring | no |
| Contract Staffing | no |
| Executive Search | no |

**Only publish a service NorthBridge actually offers.** To publish one, change its `"published": false` to `true`.
Its page (`/services/<slug>`), navigation link, homepage tile, sitemap entry and the service guide's recommendation
all appear automatically. Before publishing, read its text and adjust anything that doesn't match how NorthBridge
works, especially `process`, `useCases` and `faqs`.

Fields: `summary` is the short card text; `description` the overview paragraph; `benefits` a list of `title` and `text`
pairs; `process` the steps; `whatToShare` the checklist for employers; `metaTitle` and `metaDescription` are for search
results (keep the description under 160 characters). `bridge` picks the line illustration: `arch`, `cable`, `truss`,
`suspension` or `beam`.

## Industries (`industries.json`)

Nine industries are published. Healthcare is written but hidden (`"published": false`) until NorthBridge confirms
it recruits for healthcare.

Each industry has `roles` (shown as tags), `challenges` and `approach` (lists of `title` and `text`), `services` (the
slugs of related services; unpublished services are skipped automatically), a `candidateNote` and its own `faqs`.
Publishing or adding an industry creates its page and adds it to the homepage explorer, the industries page, the
forms' industry list and the sitemap.

## FAQs (`faqs.json`)

Questions are grouped into `employers`, `candidates` and `general`. Each has:

```json
{ "q": "The question?", "a": "The answer.", "published": true, "home": true }
```

- `"home": true` also shows it on the homepage (keep it to four or five per group).
- **"Do you charge candidates a fee?" is unpublished.** Confirm NorthBridge's policy, adjust the answer if needed, then
  set `published` to `true`.
- The FAQ page search also understands a few synonyms (CV and resume, fee and charge, job and vacancy, and so on). To add more, edit the
  `SYNONYMS` list at the top of `src/scripts/faq-search.ts`.

## Articles (`src/content/insights/`)

Each article is one Markdown file. The file name becomes the web address, so
`src/content/insights/negotiating-an-offer.md` is published at `/insights/negotiating-an-offer`.

Start the file with this block:

```markdown
---
title: "How to negotiate a job offer"
description: One or two sentences for the article list and search results (under 170 characters).
audience: candidates
publishDate: 2027-01-15
featured: false
draft: false
---

The first paragraph of the article…

## A section heading

More text. **Bold**, *italic*, [a link](/submit-resume) and lists all work.
```

- **`audience`**: `employers` or `candidates`. It decides which list the article appears in and which call to action
  sits beside it.
- **`draft: true`** keeps an article off the live site while you work on it (it still shows with `npm run dev`).
- **`updatedDate`**: optional; add it when you significantly revise an article.
- Use `##` for section headings (the article title is already the main heading).
- Reading time is calculated automatically.

Write from NorthBridge's own experience. Don't quote statistics without a source, and don't describe placements or
clients that can't be named.

## Testimonials, achievements, logos, case studies and team

These sections are **hidden until there is approved content**. The build refuses entries that are not marked as
approved, so nothing unverified can be published by accident.

**Testimonials** (`testimonials.json`):

```json
[
  {
    "quote": "Their words, exactly as approved.",
    "name": "Name as they agreed to be shown",
    "role": "Their job title or null",
    "organization": "Their organization or null",
    "audience": "employer",
    "approvedForPublication": true
  }
]
```

Get written permission for the exact wording and attribution. `audience` is `employer` or `candidate`.

**Trust items** (`trust.json`):

- `achievements`: `{ "value": "…", "label": "…", "context": "…", "verified": true }`. Only figures that belong to
  NorthBridge Consultancy and can be backed up. Achievements from the previous website appeared to describe an
  individual's earlier career, so they have not been used.
- `clients`: `{ "name": "…", "logo": "/clients/name.svg", "approvedForPublication": true }`. Put logo files in
  `public/clients/`. Only with the client's written permission.
- `caseStudies`: `title`, `industry`, `challenge`, `approach`, `outcome`, `approvedForPublication: true`. Approved by the client.
- `team`: `{ "name": "…", "role": "…", "bio": "…", "photo": "/team/name.jpg" or null, "linkedin": "https://…" or null }`.
  When the list has people in it, a team section appears on the About page.

## Process stages (`process.json`)

Exactly six stages for employers and six for candidates, each a `title` and `text`. They feed the process switcher
on the homepage, the Employers, Candidates and Process pages.

## Legal pages

The privacy policy is in `src/pages/privacy-policy.astro` and the terms in `src/pages/terms.astro`. They are written
as plain HTML paragraphs. Both describe how the website actually works (forms run in the browser, nothing is stored,
the visitor sends the email). If you add analytics, a chat widget, or anything else that collects data, update the
privacy policy before it goes live.

## Brand files

Logos are in `public/brand/` (see [BRAND.md](BRAND.md)). If you change the logo, run `npm run brand:assets` to
regenerate the favicon, app icons and the social preview image.

## Quick checks before publishing a bigger change

```bash
npm run build
```

```bash
npm run test:links
```

The first builds and type-checks the site; the second checks every internal link and anchor in the built pages.
