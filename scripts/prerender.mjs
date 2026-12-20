import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceMetaByName(html, name, content) {
  const escaped = escapeHtml(content);
  const regex = new RegExp(`<meta\\s+name="${name}"\\s+content="[^"]*"\\s*/?>`, 'i');
  if (regex.test(html)) {
    return html.replace(regex, () => `<meta name="${name}" content="${escaped}" />`);
  }
  return html.replace('</head>', () => `    <meta name="${name}" content="${escaped}" />\n  </head>`);
}

function replaceMetaByProperty(html, property, content) {
  const escaped = escapeHtml(content);
  const regex = new RegExp(`<meta\\s+property="${property}"\\s+content="[^"]*"\\s*/?>`, 'i');
  if (regex.test(html)) {
    return html.replace(regex, () => `<meta property="${property}" content="${escaped}" />`);
  }
  return html.replace('</head>', () => `    <meta property="${property}" content="${escaped}" />\n  </head>`);
}

function applySeoToHtml(template, meta, siteUrl, siteName, siteLogoUrl, options = {}) {
  const normalizedPath = meta.path.startsWith('/') ? meta.path : `/${meta.path}`;
  const canonicalUrl = `${siteUrl}${normalizedPath}`;
  const ogImage = meta.image || siteLogoUrl;
  const ogType = meta.type || 'website';

  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(meta.title)}</title>`);
  html = replaceMetaByName(html, 'description', meta.description);

  if (options.noindex) {
    html = replaceMetaByName(html, 'robots', 'noindex, follow');
  }

  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    () => `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );

  html = replaceMetaByProperty(html, 'og:type', ogType);
  html = replaceMetaByProperty(html, 'og:url', canonicalUrl);
  html = replaceMetaByProperty(html, 'og:site_name', siteName);
  html = replaceMetaByProperty(html, 'og:title', meta.title);
  html = replaceMetaByProperty(html, 'og:description', meta.description);
  html = replaceMetaByProperty(html, 'og:image', ogImage);

  html = replaceMetaByName(html, 'twitter:card', 'summary_large_image');
  html = replaceMetaByName(html, 'twitter:url', canonicalUrl);
  html = replaceMetaByName(html, 'twitter:title', meta.title);
  html = replaceMetaByName(html, 'twitter:description', meta.description);
  html = replaceMetaByName(html, 'twitter:image', ogImage);

  const jsonLdScriptRegex = /<script\s+id="dynamic-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i;
  if (meta.jsonLd) {
    const jsonString = JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c');
    const replacement = `<script id="dynamic-jsonld" type="application/ld+json">${jsonString}</script>`;
    if (jsonLdScriptRegex.test(html)) {
      html = html.replace(jsonLdScriptRegex, () => replacement);
    } else {
      html = html.replace('</head>', () => `    ${replacement}\n  </head>`);
    }
  } else {
    html = html.replace(jsonLdScriptRegex, () => '');
  }

  return html;
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = await fs.readFile(templatePath, 'utf-8');

  const entryPath = path.join(ssrDir, 'entry-server.js');
  const ssrModule = await import(pathToFileURL(entryPath).href);
  const { render, getSeoForPath, getPrerenderRoutes, SITE_URL, SITE_NAME, SITE_LOGO_URL } = ssrModule;

  const routes = getPrerenderRoutes();

  for (const route of routes) {
    const appHtml = render(route);
    const meta = getSeoForPath(route);
    let pageHtml = applySeoToHtml(template, meta, SITE_URL, SITE_NAME, SITE_LOGO_URL);
    pageHtml = pageHtml.replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`);

    const outputPath =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.replace(/^\/+/, ''), 'index.html');

    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, pageHtml, 'utf-8');
    console.log(`Pre-rendered: ${route} -> ${path.relative(rootDir, outputPath)}`);
  }

  // Generate static 404.html
  const notFoundHtmlBody = render('/404');
  const notFoundMeta = getSeoForPath('/404');
  let notFoundHtml = applySeoToHtml(template, notFoundMeta, SITE_URL, SITE_NAME, SITE_LOGO_URL, {
    noindex: true,
  });
  notFoundHtml = notFoundHtml.replace('<div id="root"></div>', () => `<div id="root">${notFoundHtmlBody}</div>`);
  const notFoundOut = path.join(distDir, '404.html');
  await fs.writeFile(notFoundOut, notFoundHtml, 'utf-8');
  console.log(`Pre-rendered: /404 -> ${path.relative(rootDir, notFoundOut)}`);

  // Clean up SSR build artifacts
  await fs.rm(ssrDir, { recursive: true, force: true });
}

run().catch((err) => {
  console.error('Pre-render failed:', err);
  process.exit(1);
});
