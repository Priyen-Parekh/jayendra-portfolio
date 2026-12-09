/**
 * Email draft builder.
 *
 * NorthBridge has no backend: every inquiry is an email the visitor sends
 * from their own email application. This module turns form answers into a
 * clearly formatted subject and body, and into a safely encoded mailto link.
 *
 * Safety rules:
 * - Recipients are fixed in src/content/data/site.json and never come from user input.
 * - Control characters are removed from every value.
 * - Line breaks are removed from single-line values and from the subject,
 *   so no extra email headers can be injected.
 * - Subject and body are percent-encoded with encodeURIComponent.
 */
import site from '../content/data/site.json';

export const RECIPIENTS = {
  client: site.emails.client,
  career: site.emails.career,
} as const;
export type Recipient = keyof typeof RECIPIENTS;

/** Links longer than this may be cut off by some email apps (notably Outlook on Windows). */
export const MAILTO_SAFE_LENGTH = 1900;

const CONTROL_CHARS = new RegExp('[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F\\u2028\\u2029]', 'g');

export function clean(value: unknown, opts: { multiline?: boolean; max?: number } = {}): string {
  const { multiline = false, max = 2000 } = opts;
  let v = typeof value === 'string' ? value : '';
  v = v.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS, '');
  v = multiline ? v.replace(/\n{3,}/g, '\n\n') : v.replace(/\s*\n\s*/g, ' ');
  return v.trim().slice(0, max);
}

const subjectClean = (s: string) => clean(s, { max: 160 }).replace(/\s{2,}/g, ' ');

export interface Draft {
  to: Recipient;
  subject: string;
  body: string;
}

export function address(to: Recipient): string {
  return RECIPIENTS[to];
}

export function mailtoUrl(draft: Draft, opts: { bodyOverride?: string } = {}): string {
  const body = (opts.bodyOverride ?? draft.body).replace(/\r?\n/g, '\r\n');
  return `mailto:${address(draft.to)}?subject=${encodeURIComponent(subjectClean(draft.subject))}&body=${encodeURIComponent(body)}`;
}

export function isTooLong(draft: Draft): boolean {
  return mailtoUrl(draft).length > MAILTO_SAFE_LENGTH;
}

/** Plain text of the whole email, for copying into any email service. */
export function plainText(draft: Draft): string {
  return `To: ${address(draft.to)}\nSubject: ${subjectClean(draft.subject)}\n\n${draft.body}`;
}

/* ---------- Formatting helpers ---------- */
type Row = [label: string, value: string | undefined];
const NOT_GIVEN = 'Not specified';

function block(title: string, rows: Row[]): string {
  const lines = rows.map(([label, value]) => `${label}: ${value && value.length ? value : NOT_GIVEN}`);
  return `${title.toUpperCase()}\n${lines.join('\n')}`;
}

function paragraph(title: string, text: string | undefined): string {
  return `${title.toUpperCase()}\n${text && text.length ? text : NOT_GIVEN}`;
}

const v = (data: Record<string, string>, key: string) => data[key] ?? '';
const join = (...parts: (string | undefined)[]) => parts.filter((p) => p && p.length).join(' | ');

/* ---------- Templates ---------- */
export function hiringDraft(d: Record<string, string>): Draft {
  const company = v(d, 'company');
  const role = v(d, 'jobTitle');
  const body = [
    'Hello NorthBridge Consultancy Team,',
    'We are interested in discussing recruitment services for our organization.',
    block('Company information', [
      ['Company Name', company],
      ['Company Website', v(d, 'website')],
      ['Industry', v(d, 'industry')],
      ['Company Size', v(d, 'companySize')],
      ['Hiring Location', v(d, 'location')],
    ]),
    block('Contact information', [
      ['Name', v(d, 'fullName')],
      ['Designation', v(d, 'designation')],
      ['Email', v(d, 'email')],
      ['Phone', v(d, 'phone')],
    ]),
    block('Hiring requirements', [
      ['Job Title', role],
      ['Number of Vacancies', v(d, 'vacancies')],
      ['Required Experience', v(d, 'experience')],
      ['Required Skills', v(d, 'skills')],
      ['Employment Type', v(d, 'employmentType')],
      ['Work Arrangement', v(d, 'workArrangement')],
      ['Budget', v(d, 'budget')],
      ['Hiring Urgency', v(d, 'urgency')],
      ['Expected Joining Date', v(d, 'joiningDate')],
    ]),
    paragraph('Additional information', v(d, 'additional')),
    'We look forward to discussing our hiring requirements with NorthBridge Consultancy.',
    `Best regards,\n${v(d, 'fullName')}\n${company}`,
  ].join('\n\n');
  return { to: 'client', subject: `Hiring Inquiry | ${join(company, role)}`, body };
}

export function careerDraft(d: Record<string, string>): Draft {
  const name = v(d, 'fullName');
  const role = v(d, 'desiredRole');
  const body = [
    'Hello NorthBridge Consultancy Team,',
    'I am interested in exploring suitable career opportunities through NorthBridge Consultancy.',
    block('Personal information', [
      ['Name', name],
      ['Email', v(d, 'email')],
      ['Phone', v(d, 'phone')],
      ['Current Location', v(d, 'currentCity')],
      ['Preferred Location', v(d, 'preferredLocation')],
    ]),
    block('Professional information', [
      ['Highest Qualification', v(d, 'qualification')],
      ['Current Job Title', v(d, 'currentTitle')],
      ['Total Experience', v(d, 'totalExperience')],
      ['Industry', v(d, 'industry')],
      ['Key Skills', v(d, 'skills')],
      ['Desired Role', role],
      ['Employment Preference', v(d, 'employmentType')],
      ['Notice Period', v(d, 'noticePeriod')],
      ['Availability', v(d, 'availability')],
      ['Expected Compensation', v(d, 'compensation')],
    ]),
    block('Professional links', [
      ['LinkedIn', v(d, 'linkedin')],
      ['Portfolio', v(d, 'portfolio')],
    ]),
    paragraph('Professional summary', v(d, 'summary')),
    paragraph('Career preferences', v(d, 'preferences')),
    paragraph('Additional information', v(d, 'additional')),
    'Please find my resume attached for your consideration.',
    'Thank you for your time.',
    `Best regards,\n${name}`,
  ].join('\n\n');
  return { to: 'career', subject: `Career Inquiry | ${join(name, role)}`, body };
}

export function generalDraft(d: Record<string, string>): Draft {
  const isEmployer = v(d, 'audience') === 'employer';
  const name = v(d, 'fullName');
  const topic = v(d, 'topic');
  const rows: Row[] = [
    ['Name', name],
    ['Email', v(d, 'email')],
    ...(isEmployer ? ([['Organization', v(d, 'organization')]] as Row[]) : []),
    ['Phone', v(d, 'phone')],
  ];
  const body = [
    'Hello NorthBridge Consultancy Team,',
    v(d, 'message'),
    block('My details', rows),
    `Best regards,\n${name}`,
  ].join('\n\n');
  return {
    to: isEmployer ? 'client' : 'career',
    subject: `${isEmployer ? 'Business Inquiry' : 'Career Question'} | ${join(topic, name)}`,
    body,
  };
}

export function recommendationDraft(d: Record<string, string>, approach: string[]): Draft {
  const role = v(d, 'roleTitle');
  const company = v(d, 'companyName');
  const body = [
    'Hello NorthBridge Consultancy Team,',
    'I used the hiring approach guide on your website and would like to discuss these requirements.',
    block('Hiring requirements', [
      ['Company', company],
      ['Role', role],
      ['Number of Positions', v(d, 'positions')],
      ['Required Experience', v(d, 'experienceLevel')],
      ['Hiring Urgency', v(d, 'urgency')],
      ['Employment Type', v(d, 'employmentType')],
    ]),
    `SUGGESTED APPROACH (GENERAL GUIDANCE FROM THE WEBSITE)\n${approach.map((a) => `- ${a}`).join('\n')}`,
    'I understand this is general information rather than an assessment or quotation. Please contact me to discuss next steps.',
    'Best regards,',
  ].join('\n\n');
  return { to: 'client', subject: `Hiring Requirements | ${join(company, role) || 'Recruitment approach'}`, body };
}

export function jobApplicationDraft(job: { title: string; id: string }): Draft {
  const body = [
    'Hello NorthBridge Consultancy Team,',
    `I would like to apply for the ${job.title} role (reference: ${job.id}) listed on your website.`,
    'Name:\nPhone:\nCurrent location:\nTotal experience:\nCurrent role:\nNotice period:',
    'Please find my resume attached for your consideration.',
    'Best regards,',
  ].join('\n\n');
  return { to: 'career', subject: `Job Application | ${job.title} | ${job.id}`, body };
}

/** Opens the visitor's default email application with the draft. */
export function openDraft(draft: Draft, opts: { bodyOverride?: string } = {}) {
  window.location.href = mailtoUrl(draft, opts);
}
