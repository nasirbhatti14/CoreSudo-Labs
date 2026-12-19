export const SITE_URL = 'https://coresudolabs.dev';
export const SITE_NAME = 'CoreSudo Labs';
export const SITE_LOGO_URL = `${SITE_URL}/logo.svg`;

export interface PageSeoMeta {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  image?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setCanonicalLink(url: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: SITE_LOGO_URL,
    description:
      'CoreSudo Labs is a software development company and learning lab building modern web applications, Python backend systems, AI/ML tools, and project-based internships.',
    founder: {
      '@type': 'Person',
      name: 'Nasir Iqbal',
      jobTitle: 'Founder',
      url: 'https://nasir-iqbal.netlify.app/',
      sameAs: [
        'https://www.linkedin.com/in/nasir-iqbal-se',
        'https://github.com/nasirbhatti14',
      ],
    },
    email: 'coresudolabs@gmail.com',
    telephone: '+923059555630',
    sameAs: [
      'https://www.linkedin.com/company/coresudo-labs',
      'https://github.com/nasirbhatti14',
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'PK',
    },
  };
}

export function applyPageSeo(meta: PageSeoMeta): void {
  const normalizedPath = meta.path.startsWith('/') ? meta.path : `/${meta.path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const ogImage = meta.image || SITE_LOGO_URL;
  const ogType = meta.type || 'website';

  document.title = meta.title;
  setMetaTag('name', 'description', meta.description);
  setCanonicalLink(canonicalUrl);

  // Open Graph
  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:image', ogImage);

  // Twitter / X
  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:url', canonicalUrl);
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setMetaTag('name', 'twitter:image', ogImage);

  // Dynamic JSON-LD structured data
  const scriptId = 'dynamic-jsonld';
  const existing = document.getElementById(scriptId);
  if (meta.jsonLd) {
    const scriptEl = existing ?? document.createElement('script');
    scriptEl.id = scriptId;
    scriptEl.setAttribute('type', 'application/ld+json');
    scriptEl.textContent = JSON.stringify(meta.jsonLd);
    if (!existing) {
      document.head.appendChild(scriptEl);
    }
  } else if (existing) {
    existing.remove();
  }
}

export const HOME_SEO: PageSeoMeta = {
  title: 'CoreSudo Labs | Software Development, AI/ML & Internships',
  description:
    'CoreSudo Labs builds modern web applications, Python backend systems, and AI/ML solutions while offering remote project-based internships with mentorship.',
  path: '/',
  type: 'website',
  jsonLd: buildOrganizationJsonLd(),
};

export const ABOUT_SEO: PageSeoMeta = {
  title: 'About CoreSudo Labs | Story, Mission & Founder',
  description:
    'Learn about CoreSudo Labs, a software development company and learning lab founded by Nasir Iqbal, combining real client engineering with student mentorship.',
  path: '/about',
  type: 'website',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About CoreSudo Labs',
    url: `${SITE_URL}/about`,
    description:
      'Learn about CoreSudo Labs, our story, mission, values, and founder Nasir Iqbal.',
    mainEntity: buildOrganizationJsonLd(),
  },
};

export const PRIVACY_SEO: PageSeoMeta = {
  title: 'Privacy Policy | CoreSudo Labs',
  description:
    'Read how CoreSudo Labs collects, uses, and protects your information on coresudolabs.dev, including cookies, advertising, and your privacy rights.',
  path: '/privacy-policy',
  type: 'website',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Privacy Policy',
    url: `${SITE_URL}/privacy-policy`,
    description:
      'Privacy Policy for CoreSudo Labs explaining data collection, cookies, third-party services, and user rights.',
  },
};

export const TERMS_SEO: PageSeoMeta = {
  title: 'Terms & Conditions | CoreSudo Labs',
  description:
    'Review the Terms & Conditions for using coresudolabs.dev, our software development services, and remote project-based internship programs.',
  path: '/terms',
  type: 'website',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Terms & Conditions',
    url: `${SITE_URL}/terms`,
    description:
      'Terms & Conditions governing website usage, services, and internship programs at CoreSudo Labs.',
  },
};

export const BLOG_LIST_SEO: PageSeoMeta = {
  title: 'Blog | CoreSudo Labs — Python, AI/ML & Career Guides',
  description:
    'Practical guides from CoreSudo Labs on Python development, AI & machine learning roadmaps, and how students can land remote tech internships.',
  path: '/blog',
  type: 'website',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'CoreSudo Labs Blog',
    url: `${SITE_URL}/blog`,
    description:
      'Practical tutorials and career guides covering Python, backend development, AI/ML, and remote internships.',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: SITE_LOGO_URL,
      },
    },
  },
};
