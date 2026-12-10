import { SITE } from '../data/site';

export function GET() {
  return new Response(`User-agent: *\nDisallow: /shots/\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
