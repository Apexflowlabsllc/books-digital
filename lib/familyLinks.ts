// Outbound Apex Flow family links. Every cross-sell URL carries the
// network campaign so Books traffic is attributable. Hosts come from
// components/ecosystem/network-directory.json — nothing here is guessed.

export type FamilyPlacement = 'home' | 'category' | 'book' | 'conversion' | 'reader' | 'modal';

export interface FamilyLink {
  id: string;
  label: string;
  href: string;
}

export interface FamilyDestination {
  id: string;
  name: string;
  detail: string;
  links: FamilyLink[];
}

const UTM_MEDIUM = 'apex_network';
const UTM_CAMPAIGN = 'family_crosssell';

interface RawDestination {
  id: string;
  name: string;
  detail: string;
  links: { id: string; label: string; href: string }[];
}

export const FAMILY_DESTINATIONS: readonly RawDestination[] = [
  {
    id: 'academy',
    name: 'Apex Flow Academy',
    detail: 'Structured courses and action guides.',
    links: [{ id: 'academy', label: 'Open Academy', href: 'https://academy.apexflowlabs.com' }],
  },
  {
    id: 'lukas-deans',
    name: "Lukas Dean's",
    detail: "The Apex Flow web diner — recipes and Luke's books.",
    links: [{ id: 'lukas-deans', label: "Open Lukas Dean's", href: 'https://lukasdeans.com' }],
  },
  {
    id: 'ai',
    name: 'Apex Flow AI',
    detail: 'AI Video and RAINBO.',
    links: [
      { id: 'ai-video', label: 'Open AI Video', href: 'https://apexflowaivideogenerator.com' },
      { id: 'rainbo', label: 'Open RAINBO', href: 'https://rainbo.apexflowlabs.com' },
    ],
  },
  {
    id: 'shield',
    name: 'Apex Flow Shield',
    detail: 'Website security scan.',
    links: [{ id: 'shield', label: 'Open Shield', href: 'https://shield.apexflowlabs.com' }],
  },
  {
    id: 'digital',
    name: 'Apex Flow Digital',
    detail: 'Websites and AI Front Desk.',
    links: [{ id: 'digital', label: 'Open Digital', href: 'https://digital.apexflowlabs.com' }],
  },
] as const;

export function familyHref(href: string, placement: FamilyPlacement): string {
  const url = new URL(href);
  url.searchParams.set('utm_source', 'books');
  url.searchParams.set('utm_medium', UTM_MEDIUM);
  url.searchParams.set('utm_campaign', UTM_CAMPAIGN);
  url.searchParams.set('utm_content', placement);
  return url.toString();
}

export function familyDestinations(placement: FamilyPlacement): FamilyDestination[] {
  return FAMILY_DESTINATIONS.map((destination) => ({
    id: destination.id,
    name: destination.name,
    detail: destination.detail,
    links: destination.links.map((link) => ({
      id: link.id,
      label: link.label,
      href: familyHref(link.href, placement),
    })),
  }));
}

export function familyDestination(id: string, placement: FamilyPlacement): FamilyDestination {
  const destination = familyDestinations(placement).find((entry) => entry.id === id);
  if (!destination) throw new Error(`Unknown family destination: ${id}`);
  return destination;
}
