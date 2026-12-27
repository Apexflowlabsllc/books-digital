// Topic clusters used by the SEO hub pages at /books/<topic>. These
// are a separate dimension from the 12 series — they map readers'
// intent words (the things they actually google) to a curated set of
// books from across the catalog.

import { TOPIC_HUBS, getTopicHub, hubSiblings, isTopicHubSlug, type TopicHub } from './topicHubs';

export interface Cluster {
  slug: string;
  name: string;
  keyword: string;
  description: string;
  fallbackSeriesSlugs: string[];
}

export const CLUSTERS: Cluster[] = TOPIC_HUBS.map((hub) => ({
  slug: hub.slug,
  name: hub.name,
  keyword: hub.keyword,
  description: hub.description,
  fallbackSeriesSlugs: hub.seriesSlugs,
}));

export const CLUSTER_SLUGS = new Set(CLUSTERS.map((c) => c.slug));

export function getClusterBySlug(slug: string): Cluster | null {
  return CLUSTERS.find((c) => c.slug === slug) ?? null;
}

export function isClusterSlug(slug: string): boolean {
  return isTopicHubSlug(slug) || CLUSTER_SLUGS.has(slug);
}

export function getSiblings(slug: string, count = 4): Cluster[] {
  return hubSiblings(slug, count).map((hub) => ({
    slug: hub.slug,
    name: hub.name,
    keyword: hub.keyword,
    description: hub.description,
    fallbackSeriesSlugs: hub.seriesSlugs,
  }));
}

export function getClusterHub(slug: string): TopicHub | null {
  return getTopicHub(slug);
}
