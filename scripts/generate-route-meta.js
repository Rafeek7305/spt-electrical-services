import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const routes = [
  {
    file: 'services.html',
    dir: 'services',
    title: 'Electrical Services in Tirunelveli & Palayamkottai | S.P.T.',
    description: 'Professional electrical installation, house rewiring, panel maintenance, LED lighting & diagnostic repairs in Tirunelveli & Palayamkottai by S.P.T.',
    canonical: 'https://sptelectricalscliniclab.com/services',
    breadcrumbs: [
      { name: 'Home', item: 'https://sptelectricalscliniclab.com/' },
      { name: 'Services', item: 'https://sptelectricalscliniclab.com/services' }
    ],
    pageSchema: {
      '@type': 'CollectionPage',
      '@id': 'https://sptelectricalscliniclab.com/services#webpage',
      url: 'https://sptelectricalscliniclab.com/services',
      name: 'Electrical Services in Tirunelveli & Palayamkottai | S.P.T.',
      description: 'Professional electrical installation, house rewiring, panel maintenance, LED lighting & diagnostic repairs in Tirunelveli & Palayamkottai by S.P.T.',
      isPartOf: { '@id': 'https://sptelectricalscliniclab.com/#website' },
      about: { '@id': 'https://sptelectricalscliniclab.com/#organization' }
    }
  },
  {
    file: 'about.html',
    dir: 'about',
    title: 'About Us | S.P.T. Electrical Services | Tirunelveli Electrician',
    description: 'Learn about S.P.T. Electrical Services. Providing reliable, code-compliant electrical work, wiring, and repairs across Tirunelveli and Palayamkottai.',
    canonical: 'https://sptelectricalscliniclab.com/about',
    breadcrumbs: [
      { name: 'Home', item: 'https://sptelectricalscliniclab.com/' },
      { name: 'About Us', item: 'https://sptelectricalscliniclab.com/about' }
    ],
    pageSchema: {
      '@type': 'AboutPage',
      '@id': 'https://sptelectricalscliniclab.com/about#webpage',
      url: 'https://sptelectricalscliniclab.com/about',
      name: 'About Us | S.P.T. Electrical Services | Tirunelveli Electrician',
      description: 'Learn about S.P.T. Electrical Services. Providing reliable, code-compliant electrical work, wiring, and repairs across Tirunelveli and Palayamkottai.',
      isPartOf: { '@id': 'https://sptelectricalscliniclab.com/#website' },
      about: { '@id': 'https://sptelectricalscliniclab.com/#organization' }
    }
  },
  {
    file: 'projects.html',
    dir: 'projects',
    title: 'Electrical Projects & Work Portfolio | S.P.T. Electrical Services',
    description: 'Browse completed residential, commercial, and panel installation projects by S.P.T. Electrical Services in Tirunelveli, Palayamkottai, and surrounding areas.',
    canonical: 'https://sptelectricalscliniclab.com/projects',
    breadcrumbs: [
      { name: 'Home', item: 'https://sptelectricalscliniclab.com/' },
      { name: 'Projects', item: 'https://sptelectricalscliniclab.com/projects' }
    ],
    pageSchema: {
      '@type': 'CollectionPage',
      '@id': 'https://sptelectricalscliniclab.com/projects#webpage',
      url: 'https://sptelectricalscliniclab.com/projects',
      name: 'Electrical Projects & Work Portfolio | S.P.T. Electrical Services',
      description: 'Browse completed residential, commercial, and panel installation projects by S.P.T. Electrical Services in Tirunelveli, Palayamkottai, and surrounding areas.',
      isPartOf: { '@id': 'https://sptelectricalscliniclab.com/#website' },
      about: { '@id': 'https://sptelectricalscliniclab.com/#organization' }
    }
  },
  {
    file: 'contact.html',
    dir: 'contact',
    title: 'Contact S.P.T. Electrical Services | Call +91 94869 39201',
    description: 'Contact S.P.T. Electrical Services in Tirunelveli & Palayamkottai. Call or WhatsApp +91 94869 39201 for prompt electrical installations, rewiring & repairs.',
    canonical: 'https://sptelectricalscliniclab.com/contact',
    breadcrumbs: [
      { name: 'Home', item: 'https://sptelectricalscliniclab.com/' },
      { name: 'Contact', item: 'https://sptelectricalscliniclab.com/contact' }
    ],
    pageSchema: {
      '@type': 'ContactPage',
      '@id': 'https://sptelectricalscliniclab.com/contact#webpage',
      url: 'https://sptelectricalscliniclab.com/contact',
      name: 'Contact S.P.T. Electrical Services | Call +91 94869 39201',
      description: 'Contact S.P.T. Electrical Services in Tirunelveli & Palayamkottai. Call or WhatsApp +91 94869 39201 for prompt electrical installations, rewiring & repairs.',
      isPartOf: { '@id': 'https://sptelectricalscliniclab.com/#website' },
      about: { '@id': 'https://sptelectricalscliniclab.com/#organization' }
    }
  }
];

function generateRouteHtml() {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.error('dist/index.html not found. Run vite build first.');
    return;
  }

  const baseHtml = fs.readFileSync(indexPath, 'utf-8');

  // Extract base JSON-LD from index.html if possible
  const jsonLdMatch = baseHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  let baseGraph = [];
  if (jsonLdMatch) {
    try {
      const parsed = JSON.parse(jsonLdMatch[1]);
      baseGraph = parsed['@graph'] || [parsed];
      // Filter out FAQPage on sub-pages (it belongs specifically to homepage)
      baseGraph = baseGraph.filter(item => item['@type'] !== 'FAQPage');
    } catch {
      console.warn('Could not parse base JSON-LD from index.html');
    }
  }

  for (const route of routes) {
    // 1. Remove legacy subdirectory if it exists to prevent Netlify trailing-slash directory redirects
    const legacyDir = path.join(distDir, route.dir);
    if (fs.existsSync(legacyDir) && fs.statSync(legacyDir).isDirectory()) {
      fs.rmSync(legacyDir, { recursive: true, force: true });
    }

    let routeHtml = baseHtml;

    // 2. Replace title
    routeHtml = routeHtml.replace(
      /<title>.*?<\/title>/i,
      `<title>${route.title}</title>`
    );

    // 3. Replace meta description
    routeHtml = routeHtml.replace(
      /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
      `<meta name="description" content="${route.description}" />`
    );

    // 4. Replace canonical link
    routeHtml = routeHtml.replace(
      /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i,
      `<link rel="canonical" href="${route.canonical}" />`
    );

    // 5. Replace Open Graph title, description, url
    routeHtml = routeHtml.replace(
      /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:title" content="${route.title}" />`
    );
    routeHtml = routeHtml.replace(
      /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:description" content="${route.description}" />`
    );
    routeHtml = routeHtml.replace(
      /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i,
      `<meta property="og:url" content="${route.canonical}" />`
    );

    // 6. Replace Twitter title and description
    routeHtml = routeHtml.replace(
      /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:title" content="${route.title}" />`
    );
    routeHtml = routeHtml.replace(
      /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/i,
      `<meta name="twitter:description" content="${route.description}" />`
    );

    // 7. Inject page-specific BreadcrumbList & Page Schema into JSON-LD
    const breadcrumbListSchema = {
      '@type': 'BreadcrumbList',
      '@id': `${route.canonical}#breadcrumb`,
      itemListElement: route.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: b.item
      }))
    };

    const routeGraph = [
      ...baseGraph,
      breadcrumbListSchema,
      route.pageSchema
    ];

    const routeJsonLd = {
      '@context': 'https://schema.org',
      '@graph': routeGraph
    };

    if (jsonLdMatch) {
      routeHtml = routeHtml.replace(
        /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
        `<script type="application/ld+json">\n${JSON.stringify(routeJsonLd, null, 2)}\n    </script>`
      );
    }

    // 8. Write directly to dist/${route.file} (e.g. dist/services.html)
    const outPath = path.join(distDir, route.file);
    fs.writeFileSync(outPath, routeHtml, 'utf-8');
    console.log(`Generated clean route HTML: ${route.file}`);
  }
}

generateRouteHtml();
