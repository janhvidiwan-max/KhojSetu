import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const FRONTEND_DIR = path.resolve(import.meta.dirname, '..');
const DIST_DIR = path.join(FRONTEND_DIR, 'dist');
const SSR_DIR = path.join(FRONTEND_DIR, 'dist-ssr');
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || process.env.VITE_SITE_URL || '')
  .trim()
  .replace(/\/+$/, '');

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function replaceMetaTag(html, attrName, attrVal, content) {
  const escaped = escapeAttr(content);
  const regex = new RegExp(
    `<meta\\s+${attrName}="${attrVal}"\\s+content="[^"]*"\\s*/?>`,
    'i'
  );
  if (regex.test(html)) {
    return html.replace(regex, `<meta ${attrName}="${attrVal}" content="${escaped}" />`);
  }
  return html.replace(
    '</head>',
    `    <meta ${attrName}="${attrVal}" content="${escaped}" />\n  </head>`
  );
}

function replaceCanonicalLink(html, href) {
  const escaped = escapeAttr(href);
  const regex = /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i;
  if (regex.test(html)) {
    return html.replace(regex, `<link rel="canonical" href="${escaped}" />`);
  }
  return html.replace(
    '</head>',
    `    <link rel="canonical" href="${escaped}" />\n  </head>`
  );
}

function resolvePublicUrl(routePath) {
  return SITE_URL ? `${SITE_URL}${routePath}` : routePath;
}

function applyRouteHead(template, meta) {
  const pageUrl = resolvePublicUrl(meta.path);
  const imageUrl = resolvePublicUrl('/og-card.png');

  let out = template.replace(
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeAttr(meta.title)}</title>`
  );
  out = replaceCanonicalLink(out, pageUrl);
  out = replaceMetaTag(out, 'name', 'description', meta.description);
  out = replaceMetaTag(out, 'property', 'og:site_name', 'ReturnHome');
  out = replaceMetaTag(out, 'property', 'og:title', meta.title);
  out = replaceMetaTag(out, 'property', 'og:description', meta.description);
  out = replaceMetaTag(out, 'property', 'og:image', imageUrl);
  out = replaceMetaTag(out, 'property', 'og:url', pageUrl);
  out = replaceMetaTag(out, 'name', 'twitter:title', meta.title);
  out = replaceMetaTag(out, 'name', 'twitter:description', meta.description);
  out = replaceMetaTag(out, 'name', 'twitter:image', imageUrl);
  return out;
}

function writeSeoArtifacts(routes) {
  const baseUrl = SITE_URL || 'http://localhost:5173';
  const lastmod = new Date().toISOString().split('T')[0];

  const sitemapEntries = routes
    .map(
      (route) => `  <url>
    <loc>${escapeXml(`${baseUrl}${route.path}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${route.path === '/' ? '1.0' : '0.8'}</priority>
  </url>`
    )
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries}
</urlset>
`;

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /dashboard
Disallow: /users
Disallow: /audit-logs

Sitemap: ${baseUrl}/sitemap.xml
`;

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf-8');
}

async function run() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`Missing client build output: ${indexHtmlPath}`);
  }

  const template = fs.readFileSync(indexHtmlPath, 'utf-8');
  if (!template.includes('<div id="root"></div>')) {
    throw new Error('Template index.html does not contain <div id="root"></div>');
  }

  // Keep a clean un-hydrated SPA shell for client-only authenticated routes (/dashboard, /cases/:id, etc.)
  fs.writeFileSync(path.join(DIST_DIR, 'app.html'), template, 'utf-8');

  const ssrEntryFile = fs
    .readdirSync(SSR_DIR)
    .find((name) => /^entry-server\.(m?js|cjs)$/.test(name));
  if (!ssrEntryFile) {
    throw new Error(`Missing SSR entry bundle inside ${SSR_DIR}`);
  }

  const { render, PUBLIC_ROUTES } = await import(
    pathToFileURL(path.join(SSR_DIR, ssrEntryFile)).href
  );

  for (const route of PUBLIC_ROUTES) {
    const { html: appHtml, meta } = render(route.path);
    let finalHtml = applyRouteHead(template, meta);
    finalHtml = finalHtml.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

    if (route.path === '/') {
      fs.writeFileSync(path.join(DIST_DIR, 'index.html'), finalHtml, 'utf-8');
    } else {
      const slug = route.path.replace(/^\/+/, '');
      fs.writeFileSync(path.join(DIST_DIR, `${slug}.html`), finalHtml, 'utf-8');
      const dirTarget = path.join(DIST_DIR, slug);
      fs.mkdirSync(dirTarget, { recursive: true });
      fs.writeFileSync(path.join(dirTarget, 'index.html'), finalHtml, 'utf-8');
    }
    console.log(`[prerender] Rendered ${route.path} (${appHtml.length} chars)`);
  }

  writeSeoArtifacts(PUBLIC_ROUTES);
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
  console.log('[prerender] Completed static SSR pre-rendering.');
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
