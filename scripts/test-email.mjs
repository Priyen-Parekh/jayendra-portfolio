/**
 * Unit tests for src/scripts/email.ts: fixed recipients, routing, subject
 * format, header-injection stripping, encoding and long-email detection.
 * Run with: npm run test:email
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const root = process.cwd(); const req = createRequire(root + '/package.json');
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'nb-email-')), 'email.bundle.mjs');
const { build } = await import(req.resolve('vite'));
await build({ root, logLevel: 'silent', configFile: false, build: { write: true, outDir: path.dirname(out), emptyOutDir: false, minify: false, lib: { entry: path.join(root, 'src/scripts/email.ts'), formats: ['es'], fileName: () => 'email.bundle.mjs' } } });
const m = await import(out);
const results = [];
const t = (name, fn) => { try { fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name + ': ' + e.message]); } };

const LS = String.fromCharCode(0x2028); const evil = 'Acme' + String.fromCharCode(13,10) + 'Bcc: attacker@example.com' + String.fromCharCode(0) + LS;
const h = m.hiringDraft({ company: evil, jobTitle: 'QA\nEngineer', fullName: 'A', email: 'a@b.co', skills: 'x\ny' });
const url = m.mailtoUrl(h);
t('recipient fixed to client', () => assert.ok(url.startsWith('mailto:client@northbridge.fit?subject=')));
t('subject has no CR/LF', () => { const subj = decodeURIComponent(url.split('subject=')[1].split('&body=')[0]); assert.ok(!/[\r\n]/.test(subj)); });
t('subject format', () => { const subj = decodeURIComponent(url.split('subject=')[1].split('&body=')[0]); assert.match(subj, /^Hiring Inquiry \| Acme Bcc: attacker@example.com \| QA Engineer$/); });
t('only subject and body params', () => { const q = url.split('?')[1]; assert.deepEqual(q.split('&').map((p) => p.split('=')[0]), ['subject', 'body']); });
t('no raw control chars in url', () => assert.ok(![...url].some((ch) => ch.charCodeAt(0) < 32 || ch === LS)));
t('body uses CRLF', () => { const body = decodeURIComponent(url.split('&body=')[1]); assert.ok(body.includes('\r\n')); assert.ok(!/[^\r]\n/.test(body)); });
t('no "submitted successfully" text', () => assert.ok(!/submitted successfully/i.test(h.body)));
const c = m.careerDraft({ fullName: 'Priya', desiredRole: 'Credit Manager', email: 'p@x.co' });
t('career goes to career address', () => assert.ok(m.mailtoUrl(c).startsWith('mailto:career@northbridge.fit')));
t('career subject', () => assert.equal(c.subject.replace(/\s+/g,' '), 'Career Inquiry | Priya | Credit Manager'));
const g1 = m.generalDraft({ audience: 'employer', fullName: 'X', email: 'x@y.co', message: 'hi' });
const g2 = m.generalDraft({ audience: 'candidate', fullName: 'X', email: 'x@y.co', message: 'hi' });
t('general routes employer to client', () => assert.equal(g1.to, 'client'));
t('general routes candidate to career', () => assert.equal(g2.to, 'career'));
const long = m.careerDraft({ fullName: 'L', email: 'l@x.co', summary: 'word '.repeat(600) });
t('long draft detected', () => assert.ok(m.isTooLong(long)));
t('short draft not long', () => assert.ok(!m.isTooLong(c)));
t('clean caps length', () => assert.equal(m.clean('a'.repeat(5000)).length, 2000));
t('recommendation to client', () => assert.equal(m.recommendationDraft({}, ['x']).to, 'client'));
t('job application subject', () => assert.equal(m.jobApplicationDraft({ title: 'QA', id: 'nb-1' }).subject, 'Job Application | QA | nb-1'));
t('plainText includes To and Subject', () => assert.match(m.plainText(c), /^To: career@northbridge\.fit\nSubject: /));
for (const [s, n] of results) console.log(s, n);
console.log('MAILTO_SAFE_LENGTH', m.MAILTO_SAFE_LENGTH, 'hiring url length', url.length);
process.exit(results.some(([s]) => s === 'FAIL') ? 1 : 0);
