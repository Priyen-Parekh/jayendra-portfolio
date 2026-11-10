# Jayendra Singh Bhati — Python portfolio

An employer-first Flask recruitment website, ready to deploy to Vercel.
Features a blue-and-white visual identity, employer-led calls to action,
recruitment services, expandable industry insights, placement examples,
an engagement process, FAQs and a company hiring-brief form.
Includes sales, operations and credit recruitment; BFSI, NBFC, FMCG, pharma,
manufacturing, real estate and construction; 65+ hires during a three-month period;
industry hiring perspectives, business results and separate company/candidate contact options.
Education and academic content have been removed for a business-focused presentation.

## Run locally on macOS

Extract the ZIP, open Terminal in this folder, then run:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000. Stop the server with Control+C.
If port 5000 is occupied, use `flask --app app run --port 5001` instead.

## Deploy to Vercel using GitHub

1. Extract the ZIP.
2. Create a GitHub repository and upload the contents of this folder.
   Keep app.py, requirements.txt, vercel.json, templates/ and public/ at the
   repository root. Do not upload only the ZIP.
3. In Vercel, create a new project and import that GitHub repository.
4. Set the Root Directory to the directory containing app.py (the repository
   root if you followed step 2). Use Flask detection/defaults. No custom build
   command or output directory is needed for this project.
5. Deploy and open the URL Vercel returns. Verify the page and stylesheet load.

## Deploy from Terminal without GitHub

Install Node.js first if npm is unavailable. From the extracted folder:

```bash
npx vercel@latest
```

Sign in and follow the setup prompts, using this folder as the project root.
To publish the production deployment:

```bash
npx vercel@latest --prod
```

## Edit the website

- Content and contact links: templates/index.html
- Colors, spacing, mobile layout and typography: public/styles.css
- Employer inquiry draft generation: public/portfolio.js
- Python routes: app.py
- Python dependencies: requirements.txt
- Vercel function settings: vercel.json

Vercel discovers the Flask app named `app` in app.py. It serves public/portfolio.js
at /portfolio.js and public/styles.css
at /styles.css from its CDN; the Python route also supports local development.
No database, API keys or environment variables are required.
Email and phone links open the visitor's email or phone application. The company inquiry and candidate CV buttons open separate prefilled email drafts.
Candidates must attach their CV manually in their email application. No upload
storage or contact-form backend is included. Fonts load from Google Fonts with system-font fallbacks.
The placement metric is static text; update it only with verified figures.

This package was tested locally with Flask. It has not been deployed to your
Vercel account. The prior hosted portfolio is independent of this ZIP.

Official deployment reference:
https://vercel.com/docs/frameworks/backend/flask

## Employer inquiry flow

The primary CTA leads to the hiring-brief form. Required fields are company,
contact name, work email, industry, location and roles. On completion, the form
creates a draft on the page. Nothing is sent automatically or stored in a database.
The visitor can open their email app or copy the text and send it to
jsbrecruiter@outlook.com. Attachments are added in the visitor's email app.
The website does not send email through SMTP or an email API and does not claim
that an inquiry has been delivered. No server-side lead storage is included.
Candidate CV sharing remains a separate, secondary email link.

The 65+ placement figure is described as a three-month period rather than a
rolling current statistic. Update it only when new results are verified.

## Upload this update

Copy the project files into your existing local portfolio repository, preserving
its .git folder. Run git status and confirm the repository root is your portfolio
folder with git rev-parse --show-toplevel before staging, committing and pushing.
Do not initialize or upload your entire home directory.

## Verification

Flask route and asset checks and JavaScript syntax checks were performed.
Automated browser rendering was unavailable in the build environment. After
publishing, review desktop/mobile layout and complete a sample hiring brief.
Draft preparation should never display an inquiry-sent confirmation.
