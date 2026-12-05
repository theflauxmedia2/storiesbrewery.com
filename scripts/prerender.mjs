// After `vite build`: write static HTML for the blog routes only (dist/blog/ and dist/blog/<slug>/), so crawlers
// and link previews see the post and its head tags without running JS. Other pages stay client-rendered.
// Also adds the blog URLs to dist/sitemap.xml. Loading entry-server validates every post: a bad file fails here.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const SITE_URL = 'https://storiesbrewery.com';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

// React 19 hoists <title>/<meta>/<link> to the start of renderToString output; the page body follows.
const HEAD_RUN = /^(?:<(?:link|meta)\b[^>]*\/>|<title>[^<]*<\/title>)*/;
const JSON_LD = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;

function page(template, rendered) {
  const headTags = rendered.match(HEAD_RUN)[0];
  let body = rendered.slice(headTags.length);
  const jsonLd = body.match(JSON_LD) ?? [];
  body = body.replace(JSON_LD, '');
  // Drop the homepage's copies of every tag this page sets (title, description, og:*, twitter:*, ...)
  // and its hero preload, so the blog page never carries the homepage's metadata.
  const keys = new Set([...headTags.matchAll(/<meta (?:name|property)="([^"]+)"/g)].map((m) => m[1]));
  let html = template
    .replace(/<title>[\s\S]*?<\/title>\s*/, '')
    .replace(/<link rel="preload" href="\/stbr\/[^"]*" as="image"[^>]*>\s*/, '')
    .replace(/<meta (?:name|property)="([^"]+)"[^>]*>\s*/g, (tag, key) => (keys.has(key) ? '' : tag));
  // data-prerender: main.tsx removes these on boot because the app then renders its own head tags.
  const head = (headTags + jsonLd.join('')).replace(/<(link|meta|title|script)\b/g, '<$1 data-prerender=""');
  // Function replacements: post text may contain "$&" or "$'", which a replacement string would expand.
  html = html.replace('</head>', () => `${head}\n  </head>`).replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
  if (!html.includes(body) || !html.includes('data-prerender')) throw new Error('dist/index.html is missing </head> or <div id="root"></div>');
  return html;
}

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function sitemap(posts) {
  const file = path.join(dist, 'sitemap.xml');
  const old = await readFile(file, 'utf8');
  if (!old.includes('</urlset>')) throw new Error('dist/sitemap.xml has no </urlset>');
  if (!posts.length) return; // no posts: sitemap stays exactly as public/sitemap.xml
  const url = (loc, lastmod, extra = '') =>
    `  <url>\n    <loc>${xml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n${extra}  </url>\n`;
  const entries =
    url(`${SITE_URL}/blog/`, posts[0].datePublished) +
    posts
      .map((p) =>
        url(
          `${SITE_URL}/blog/${p.slug}/`,
          p.datePublished,
          `    <image:image>\n      <image:loc>${xml(SITE_URL + p.image)}</image:loc>\n    </image:image>\n`,
        ),
      )
      .join('');
  await writeFile(file, old.replace('</urlset>', () => `${entries}</urlset>`));
  console.log(`sitemap: added /blog/ and ${posts.length} post(s)`);
}

// mode production: the dev-only lovable-tagger plugin would otherwise stamp data attributes into the HTML.
const vite = await createServer({ root, mode: 'production', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { render, blogPosts } = await vite.ssrLoadModule('/src/entry-server.tsx');
  const template = await readFile(path.join(dist, 'index.html'), 'utf8');
  for (const p of blogPosts) {
    if (!existsSync(path.join(dist, p.image))) throw new Error(`content/blog/${p.slug}.json: image ${p.image} is not in public/`);
  }
  const routes = ['/blog/', ...blogPosts.map((p) => `/blog/${p.slug}/`)];
  for (const route of routes) {
    const file = path.join(dist, route, 'index.html');
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, page(template, render(route)));
    console.log(`prerendered ${route}`);
  }
  await sitemap(blogPosts);
} finally {
  await vite.close();
}
