# Testing report

Date: 9 December 2026. Build: Astro 7.4, Node 24, local development server and local production build.

This report lists only what was actually run or inspected. **No Lighthouse, PageSpeed, axe or other scored audit was
run**, so no performance or accessibility scores are claimed. Section 4 lists what still needs testing before launch.

## 1. Automated checks

| Check | Command | Result |
| --- | --- | --- |
| Type and template check | `npm run check` (part of `npm run build`) | 73 files, **0 errors, 0 warnings**. One hint: `document.execCommand` is deprecated. It is used on purpose, only as the copy fallback for browsers without the Clipboard API. |
| Production build | `npm run build` | **36 pages** built: 16 main pages (including the 404), 3 service pages, 9 industry pages and 8 articles, plus `sitemap.xml` and `robots.txt`. |
| Email builder unit tests | `npm run test:email` | **17 of 17 pass** (see 1.1) |
| Internal links and anchors | `npm run test:links` | **36 pages, 3,087 internal references, none broken.** Every `#anchor` exists on its target page; every `mailto:` goes to `client@` or `career@northbridge.fit` only. |

### 1.1 Email builder tests (`scripts/test-email.mjs`)

- Employer drafts go to `client@northbridge.fit`; candidate drafts to `career@northbridge.fit`; the general form routes
  by the visitor's choice in both directions; the service guide goes to `client@`.
- Subjects follow fixed formats: `Hiring Inquiry | company | role`, `Career Inquiry | name | role`, `Business Inquiry | …` or
  `Career Question | …` from the contact form, `Hiring Requirements | …` from the service guide, and
  `Job Application | title | id`.
- Carriage returns, line feeds, Unicode line separators and other control characters are removed from subjects, so a
  typed `Bcc:` cannot become an email header.
- `mailto:` links contain only `subject` and `body` parameters, both URL-encoded. Bodies use CRLF line endings.
- No draft contains the phrase "submitted successfully".
- Drafts over the 1,900-character safe length are detected; short ones are not.
- `clean()` enforces maximum lengths; the plain-text copy includes the To and Subject lines.

### 1.2 Colour contrast (calculated with the WCAG 2.2 formula)

19 text and button colour pairs were calculated. **All meet AA (4.5:1).** Lowest: white on Signal blue 5.09:1, Lagoon
on Mist 5.09:1, Lagoon on Lagoon tint 5.12:1. Body text (Ink on Porcelain) is 15.5:1. Muted text on Midnight is 8.9:1.

### 1.3 SEO metadata

- Every page has a unique `<title>`, a meta description and a canonical URL (checked on 19 routes).
- Meta descriptions for pages, services and industries were trimmed to **160 characters or fewer**. Article
  descriptions are limited to 170 characters by the content schema.
- Organization data on every page; BreadcrumbList on inner pages; FAQPage on the FAQ, service and industry pages;
  Service on service pages; Article on articles. JobPosting is generated only from published, unexpired jobs, so it is
  currently absent (no vacancies are listed).
- These were checked in the built HTML, **not** yet in Google's Rich Results Test (see section 4).

## 2. Browser testing

All browser tests used the Chromium-based browser built into the Claude desktop app, against the local server.

### 2.1 Layout and responsiveness

- **Horizontal overflow:** 22 routes loaded at widths **320, 375, 390, 768, 1024, 1440 and 1920 px**. No page scrolls
  sideways at any width.
- **Elements past the screen edge** (stricter check at 320, 375 and 768 px): the only elements found were the industry
  buttons on the homepage, inside a row that is meant to scroll sideways on phones. Nothing else.
- **Visual review at 1440 px:** homepage (every section), Employers, a service page, Careers, an article, the 404 page.
- **Visual review at 375 px:** homepage hero and journey panels, mobile menu, Contact, Submit Resume form, FAQ, the
  sticky Hire Talent / Find a Job bar.

### 2.2 Accessibility structure (19 routes)

An automated sweep of the rendered pages checked: exactly one `h1`; no skipped heading levels in the main content;
`alt` on every image; no duplicate `id`s; an accessible name on every link and button; a label on every form field;
every `aria-describedby`, `aria-labelledby` and `aria-controls` points at an element that exists; `lang` is set.
**No issues found.** This is a structural check, not a full WCAG audit.

### 2.3 Keyboard

- Industry explorer and process switcher tabs: arrow keys move between tabs and wrap around, `Home`/`End` jump to the
  ends, only the selected panel is visible.
- Mobile menu: opens and closes from the button; `Escape` closes it and returns focus to the button.
- Recommender result: focus moves to the result when it appears.

### 2.4 Forms and tools

| Flow | What was checked | Result |
| --- | --- | --- |
| Hire Talent brief | Prefill from the address (`industry`, `jobTitle`, `urgency`); step validation ("Please check the 2 highlighted fields."); invalid email message; review summary and full email preview | Pass |
| Submit Resume (career inquiry) | Four steps to the review; recipient `career@`; subject `Career Inquiry | name | role`; resume attachment notice shown; long-email notice and copy-first path shown for a long draft | Pass |
| Contact general form | Choosing "candidate" routes to `career@` and hides the Organization field; choosing "employer" routes to `client@` and shows it; full email preview shows the right To line | Pass |
| Header injection | Typing a line break and `Bcc: …` into single-line fields (Hire Talent and Contact) | Line breaks removed; text stays inside the subject |
| Service guide (recommender) | All four questions required ("Answer all four questions…"); result names a published service with steps and a link to a prefilled brief | Pass |
| Copy buttons | Copy Email Content with a real click: "Email content copied…" confirmation | Pass |
| FAQ finder | "resume" (6 matches), "cv" (4, via synonym), "fee" (1), nonsense word (no-results state with both email addresses), clearing the search, `/faq#candidates` opens the Candidates tab | Pass |
| 404 | Unknown address returns HTTP 404 with the custom page | Pass (dev server) |

## 3. Problems found and fixed during testing

1. **Journey panels:** the bridge drawing overlapped the headings. Moved it into the normal layout.
2. **Process and Careers sections:** headings squeezed into narrow columns and overlapped their introductions. Added a
   stacked heading layout.
3. **Unconfirmed claims:** "No fee" (Process page) and "We never ask candidates for payment" (Terms) were removed,
   because NorthBridge's candidate-fee policy hasn't been confirmed.
4. **Social preview image:** the bridge deck line didn't render. Fixed the gradient and checked the image visually.
5. **Mobile menu:** opened as a thin strip instead of covering the screen. The header's blur effect was trapping the
   menu; the blur now sits on a background layer. Rechecked at 375 px.
6. **Tab keyboard support:** the industry list is a row on phones and a column on desktops. Both arrow-key directions
   now work in all tab lists.
7. **Bridge illustrations:** on drawings with many lines the draw-in took over 5 seconds. Now capped at about 2.4 seconds.
8. **Meta descriptions:** 15 were over 160 characters and would be cut off in search results. Shortened.
9. **Phone and address:** these settings existed but were never displayed. They now appear in the footer and the
   organization data once filled in.

## 4. Not yet tested: do these before launch

- **Real email applications.** Clicking the Prepare … Email buttons was not done in testing, because it would open the
  tester's own mail app. Please try each form on: Gmail and Outlook on the web (as the default mail handler), Apple
  Mail, Outlook desktop, and the default mail apps on an iPhone and an Android phone. Check the subject, the line
  breaks, and that long drafts paste correctly after **Copy and open email**.
- **Other browsers and real devices:** Safari (macOS and iOS), Firefox, Samsung Internet. The scroll-linked animations
  use a newer CSS feature; browsers without it show the same content without the animation, which is intended but not checked.
- **Screen readers:** VoiceOver (macOS, iOS) and NVDA (Windows), especially the multi-step forms, the tabs and the review step.
- **Reduced motion:** implemented with `prefers-reduced-motion` media queries and the hero pause button; checked in
  the code, not with the system setting turned on.
- **JavaScript turned off:** the fallback styles that show all tab panels were checked in the code, not in a browser.
- **Scored audits:** run Lighthouse (or PageSpeed Insights) and axe DevTools against the deployed site.
- **Production configuration** (only active on Vercel): security headers at https://securityheaders.com, clean URLs,
  the redirects in `vercel.json`, the HTTPS certificate, and the 404 status code.
- **Structured data** in Google's Rich Results Test.
- **Job listings:** no jobs are listed, so the job cards, the Apply by email button, JobPosting data and hiding expired
  jobs were not exercised with real content. Add a test job on a preview deployment first.
- **Email delivery after the DNS change:** see the checklist in [DEPLOYMENT.md](DEPLOYMENT.md).
