import type { Metadata } from 'next';
import catalog from './catalog.json';
import { COMPANY_SHARE_IMAGE } from '../config';

export const origin = 'https://shaffercon.com';
export const published = '2026-12-20';
export const hub = '/tools/';
export const report = 'los-angeles-electrical-cost-report';
export const url = (slug: string) => hub + slug + '/';
export const publisher = {
  '@type': 'Organization',
  '@id': origin + '/#organization',
  name: 'Shaffer Construction, Inc.',
  url: origin,
};
export const lookup = (slug: string) => catalog.find((t) => t.slug === slug);
export type Entry = (typeof catalog)[number];

export function toolMeta(name: string, description: string, path: string): Metadata {
  const title = name + ' | Shaffer Construction';
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      siteName: 'Shaffer Construction',
      type: 'website',
      url: origin + path,
      images: [COMPANY_SHARE_IMAGE],
    },
    twitter: { card: 'summary_large_image', title, description, images: [COMPANY_SHARE_IMAGE] },
  };
}
