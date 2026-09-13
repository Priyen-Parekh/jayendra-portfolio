# Jayendra Singh Bhati — Python portfolio

A redesigned Flask recruiter portfolio, ready to deploy to Vercel.
Features a deep green and mint palette, editorial typography, responsive cards,
subtle entrance and scroll motion, and reduced-motion accessibility support.
Includes sales, operations and credit recruitment; BFSI, NBFC, FMCG, pharma,
manufacturing, real estate and construction; 65+ hires in the last 3 months;
experience, education and updated contact details.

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
- Subtle scroll motion: public/portfolio.js
- Python routes: app.py
- Python dependencies: requirements.txt
- Vercel function settings: vercel.json

Vercel discovers the Flask app named `app` in app.py. It serves public/portfolio.js
at /portfolio.js and public/styles.css
at /styles.css from its CDN; the Python route also supports local development.
No database, API keys or environment variables are required.
Email and phone links open the visitor's email or phone application. There is no
contact-form backend. Fonts load from Google Fonts with system-font fallbacks.
The 65+ hires / last 3 months claim is static text; update it as needed.

This package was tested locally with Flask. It has not been deployed to your
Vercel account. The prior hosted portfolio is independent of this ZIP.

Official deployment reference:
https://vercel.com/docs/frameworks/backend/flask
