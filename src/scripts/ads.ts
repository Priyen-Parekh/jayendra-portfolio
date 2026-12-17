/**
 * Reports a prepared inquiry to Google Ads as a conversion.
 *
 * Only the conversion label is passed on: never form values, the draft or the
 * email address. The site cannot know whether the visitor then sends the email,
 * so this counts inquiries started. Does nothing until the labels are set in
 * site.json, or when the Google tag is absent (for example in development).
 */
import site from '../content/data/site.json';
import type { Recipient } from './email';

type Gtag = (command: 'event', name: string, params: Record<string, string>) => void;

const labels: Record<Recipient, string | null> = {
  client: site.googleAdsConversions.employer,
  career: site.googleAdsConversions.candidate,
};
const reported = new Set<Recipient>();

/** Counts each audience at most once per page view, however often a button is pressed. */
export function reportInquiry(to: Recipient) {
  const sendTo = labels[to];
  const gtag = (window as Window & { gtag?: Gtag }).gtag;
  if (!sendTo || !gtag || reported.has(to)) return;
  reported.add(to);
  gtag('event', 'conversion', { send_to: sendTo });
}
