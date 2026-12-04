// Single source for name, contact details and navigation.
// Editors change these values in content/settings/site.json through the editor.
import settings from '../content/settings/site.json';

export interface SocialLink { label: string; url: string }

export const site = { ...settings, social: settings.social as SocialLink[] };

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '').slice(-10)}`;

export const mainNav = [
  { label: 'Stories', href: '/stories' },
  { label: 'Events', href: '/events' },
  { label: 'The Magazine', href: '/magazine' },
  { label: 'Pickup Locations', href: '/pickup-locations' },
  { label: 'Advertise', href: '/advertise' },
];

export const footerNav = [
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'FAQ', href: '/faq' },
  { label: 'DINE', href: '/dine' },
  { label: 'VINE', href: '/vine' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
];
