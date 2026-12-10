import type {MetadataRoute} from 'next';
import {insights} from '@/lib/insights';
import {siteUrl} from '@/lib/seo';

// Do not derive this list from the route filesystem: portals and checkout are not indexable.
const publicPaths = [
  '/', '/careers', '/pricing', '/solutions', '/about', '/contact', '/privacy',
  '/terms', '/cookies', '/support', '/install', '/locations', '/insights',
  ...insights.map(({slug}) => '/insights/' + slug),
];

export default function sitemap():MetadataRoute.Sitemap{
  return publicPaths.map(path => ({
    url:new URL(path,siteUrl).href,
    changeFrequency:path==='/careers'?'daily':'monthly',
  }));
}
