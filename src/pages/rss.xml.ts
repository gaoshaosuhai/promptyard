import type { APIRoute } from 'astro';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '@/consts';

// Minimal RSS scaffold. Phase 11 (guides) will populate items.
// Phase 02 (per-tool template) may add tool-launch items.

export const GET: APIRoute = () => {
  const items: { title: string; link: string; description: string; pubDate: string }[] = [];

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}</link>
    <description>${SITE_DESCRIPTION}</description>
    <language>en-us</language>
${items
  .map(
    (i) => `    <item>
      <title>${i.title}</title>
      <link>${i.link}</link>
      <description>${i.description}</description>
      <pubDate>${i.pubDate}</pubDate>
    </item>`,
  )
  .join('\n')}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
