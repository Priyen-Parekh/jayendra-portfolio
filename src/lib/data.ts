/**
 * Loads and validates every editable content file in src/content/data.
 * If a file contains a mistake (a missing field, a wrong date format),
 * the build stops with a message naming the file and the field, instead
 * of publishing a broken page.
 */
import { z } from 'astro/zod';
import siteRaw from '../content/data/site.json';
import servicesRaw from '../content/data/services.json';
import industriesRaw from '../content/data/industries.json';
import careerAreasRaw from '../content/data/career-areas.json';
import jobsRaw from '../content/data/jobs.json';
import faqsRaw from '../content/data/faqs.json';
import testimonialsRaw from '../content/data/testimonials.json';
import trustRaw from '../content/data/trust.json';
import processRaw from '../content/data/process.json';

function load<T extends z.ZodType>(file: string, schema: T, raw: unknown): z.infer<T> {
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new Error(`\n\nContent error in src/content/data/${file}:\n${z.prettifyError(result.error)}\n`);
  }
  return result.data;
}

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens only, e.g. "banking-services"');
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the date format YYYY-MM-DD, e.g. 2026-12-31');
const email = z.email();
const bridge = z.enum(['arch', 'cable', 'truss', 'suspension', 'beam']);
const qa = z.object({ q: z.string().min(1), a: z.string().min(1) });
const titled = z.object({ title: z.string().min(1), text: z.string().min(1) });

/* ---------- Site ---------- */
const conversion = z.string().regex(/^AW-\d+\/[\w-]+$/, 'Use the send_to value from Google Ads, such as AW-123456789/AbC-dEf').nullable();
const SiteSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  url: z.url(),
  tagline: z.string(),
  footerTagline: z.string(),
  description: z.string(),
  emails: z.object({ client: email, career: email }),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  serviceAreas: z.array(z.string()),
  languages: z.array(z.string()),
  foundingYear: z.number().int().nullable(),
  social: z.array(z.object({ name: z.string(), url: z.url() })),
  googleTagId: z.string().regex(/^(GTM|GT|G|AW)-[A-Z0-9]+$/).nullable(),
  googleAdsConversions: z.object({ employer: conversion, candidate: conversion }),
  legal: z.object({
    registeredName: z.string().nullable(),
    jurisdiction: z.string().nullable(),
    reviewedByCounsel: z.boolean(),
    lastUpdated: isoDate,
  }),
});
export const site = load('site.json', SiteSchema, siteRaw);

/* ---------- Services ---------- */
const ServiceSchema = z.object({
  slug,
  published: z.boolean(),
  name: z.string(),
  navNote: z.string(),
  icon: z.enum(['arch', 'precision', 'truss', 'stack', 'calendar', 'pylon']),
  bridge,
  summary: z.string(),
  description: z.string(),
  useCases: z.array(z.string()),
  benefits: z.array(titled),
  process: z.array(z.string()),
  whatToShare: z.array(z.string()),
  faqs: z.array(qa),
  metaTitle: z.string(),
  metaDescription: z.string(),
});
export type Service = z.infer<typeof ServiceSchema>;
const allServices = load('services.json', z.array(ServiceSchema), servicesRaw);
export const services = allServices.filter((s) => s.published);
export const getService = (s: string) => services.find((x) => x.slug === s);
export const isServicePublished = (s: string) => services.some((x) => x.slug === s);

/* ---------- Industries ---------- */
const IndustrySchema = z.object({
  slug,
  published: z.boolean(),
  name: z.string(),
  shortName: z.string(),
  bridge,
  tagline: z.string(),
  summary: z.string(),
  intro: z.string(),
  challenges: z.array(titled),
  categories: z.array(z.string()),
  roles: z.array(z.string()),
  services: z.array(slug),
  approach: z.array(titled),
  candidateNote: z.string(),
  faqs: z.array(qa),
  metaTitle: z.string(),
  metaDescription: z.string(),
});
export type Industry = z.infer<typeof IndustrySchema>;
const allIndustries = load('industries.json', z.array(IndustrySchema), industriesRaw);
export const industries = allIndustries.filter((i) => i.published);
export const getIndustry = (s: string) => industries.find((x) => x.slug === s);
/** Only the services that are published, in the order the industry lists them. */
export const servicesFor = (industry: Industry) =>
  industry.services.map(getService).filter((s): s is Service => Boolean(s));

/* ---------- Careers ---------- */
const CareerAreaSchema = z.object({ name: z.string(), text: z.string(), examples: z.array(z.string()) });
export const careerAreas = load('career-areas.json', z.array(CareerAreaSchema), careerAreasRaw);

const JobSchema = z.object({
  id: slug,
  published: z.boolean(),
  title: z.string(),
  hiringOrganization: z.string().nullable(),
  industry: z.string(),
  location: z.object({
    city: z.string(),
    region: z.string().nullable(),
    country: z.string().length(2, 'Use the two-letter country code, e.g. IN'),
  }),
  workArrangement: z.enum(['On-site', 'Hybrid', 'Remote']),
  employmentType: z.enum(['Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship']),
  experience: z.string(),
  salary: z
    .object({ min: z.number(), max: z.number(), currency: z.string().length(3), period: z.enum(['YEAR', 'MONTH']) })
    .nullable(),
  summary: z.string(),
  responsibilities: z.array(z.string()),
  requirements: z.array(z.string()),
  datePosted: isoDate,
  validThrough: isoDate,
});
export type Job = z.infer<typeof JobSchema>;
const allJobs = load('jobs.json', z.array(JobSchema), jobsRaw);
const today = new Date().toISOString().slice(0, 10);
/** Published vacancies whose closing date has not passed at build time. */
export const jobs = allJobs.filter((j) => j.published && j.validThrough >= today);

/* ---------- FAQs ---------- */
const FaqSchema = qa.extend({ home: z.boolean().optional(), published: z.boolean() });
const FaqsSchema = z.object({
  employers: z.array(FaqSchema),
  candidates: z.array(FaqSchema),
  general: z.array(FaqSchema),
});
const allFaqs = load('faqs.json', FaqsSchema, faqsRaw);
export const faqs = {
  employers: allFaqs.employers.filter((f) => f.published),
  candidates: allFaqs.candidates.filter((f) => f.published),
  general: allFaqs.general.filter((f) => f.published),
};

/* ---------- Testimonials and trust (hidden while empty) ---------- */
const TestimonialSchema = z.object({
  quote: z.string(),
  name: z.string(),
  role: z.string().nullable(),
  organization: z.string().nullable(),
  audience: z.enum(['employer', 'candidate']),
  approvedForPublication: z.literal(true, { message: 'Only add testimonials that the person has approved. Set approvedForPublication to true.' }),
});
export const testimonials = load('testimonials.json', z.array(TestimonialSchema), testimonialsRaw);

const TrustSchema = z.object({
  achievements: z.array(z.object({
    value: z.string(),
    label: z.string(),
    context: z.string(),
    verified: z.literal(true, { message: 'Only add achievements that belong to NorthBridge and have been verified.' }),
  })),
  clients: z.array(z.object({
    name: z.string(),
    logo: z.string().startsWith('/'),
    approvedForPublication: z.literal(true, { message: 'Only show client logos with written permission.' }),
  })),
  caseStudies: z.array(z.object({
    title: z.string(),
    industry: z.string(),
    challenge: z.string(),
    approach: z.string(),
    outcome: z.string(),
    approvedForPublication: z.literal(true, { message: 'Only add case studies approved by the client.' }),
  })),
  team: z.array(z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string(),
    photo: z.string().startsWith('/').nullable(),
    linkedin: z.url().nullable(),
  })),
});
export const trust = load('trust.json', TrustSchema, trustRaw);
export const hasTrustContent =
  trust.achievements.length + trust.clients.length + trust.caseStudies.length + testimonials.length > 0;

/* ---------- Process ---------- */
const ProcessSchema = z.object({ employers: z.array(titled).length(6), candidates: z.array(titled).length(6) });
export const recruitmentProcess = load('process.json', ProcessSchema, processRaw);

/* ---------- Helpers ---------- */
export const absoluteUrl = (path: string) => (path === '/' ? site.url : site.url.replace(/\/$/, '') + path);

export const nav = {
  employers: [
    { label: 'Recruitment solutions', href: '/services', note: 'How we support hiring teams' },
    { label: 'Industries we serve', href: '/industries', note: `${industries.length} sectors, from BFSI to manufacturing` },
    ...services.map((s) => ({ label: s.name, href: `/services/${s.slug}`, note: s.navNote })),
    { label: 'Submit hiring requirements', href: '/hire-talent', note: 'Prepare a structured hiring brief', emphasis: true },
  ],
  candidates: [
    { label: 'Career opportunities', href: '/careers', note: 'Areas we recruit for and current openings' },
    { label: 'Submit your resume', href: '/submit-resume', note: 'Prepare a career inquiry email', emphasis: true },
    { label: 'Career guidance', href: '/insights#for-candidates', note: 'Resume, interview and career articles' },
    { label: 'Recruitment process', href: '/process#candidates', note: 'What happens after you get in touch' },
    { label: 'Candidate FAQs', href: '/faq#candidates', note: 'Straight answers to common questions' },
  ],
};
