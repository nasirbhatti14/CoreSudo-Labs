import { getBlogPostBySlug } from '../data/blogPosts';
import {
  INTERNSHIP_TRACKS,
  INTERNSHIPS_HUB_FAQS,
  getInternshipTrackBySlug,
} from '../data/internshipTracks';
import { SERVICE_OFFERINGS, SERVICES_FAQS } from '../data/services';

export const SITE_URL = 'https://coresudolabs.dev';
export const SITE_NAME = 'CoreSudo Labs';
export const SITE_LOGO_URL = `${SITE_URL}/logo.svg`;
export const FOUNDER_IMAGE_URL = `${SITE_URL}/founder.jpg`;
export const COMPANY_LINKEDIN_URL = 'https://www.linkedin.com/company/coresudo-labs';
export const FOUNDER_LINKEDIN_URL = 'https://www.linkedin.com/in/nasir-iqbal-se/';
export const FOUNDER_GITHUB_URL = 'https://github.com/nasirbhatti14';

export interface PageSeoMeta {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article' | 'profile';
  image?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: SITE_LOGO_URL,
    description:
      'CoreSudo Labs is a software development company and learning lab building modern web applications, Python backend systems, AI/ML tools, and project-based remote internships.',
    founder: {
      '@type': 'Person',
      name: 'Nasir Iqbal',
      jobTitle: 'Founder',
      url: `${SITE_URL}/founder`,
      sameAs: [FOUNDER_LINKEDIN_URL, FOUNDER_GITHUB_URL],
    },
    email: 'coresudolabs@gmail.com',
    telephone: '+923059555630',
    sameAs: [COMPANY_LINKEDIN_URL, FOUNDER_GITHUB_URL],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'PK',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Software Development Services',
      itemListElement: SERVICE_OFFERINGS.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: service.title,
          description: service.shortDescription,
          url: service.linkHref
            ? `${SITE_URL}${service.linkHref}`
            : `${SITE_URL}/services#${service.id}`,
        },
      })),
    },
  };
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description:
      'Software development services, AI/ML solutions, remote internships, and technical guides from CoreSudo Labs.',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function buildFounderPersonJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Nasir Iqbal',
    jobTitle: 'Founder',
    description:
      'Software Engineering student at The Islamia University of Bahawalpur, Python and backend developer, and founder of CoreSudo Labs.',
    worksFor: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'The Islamia University of Bahawalpur',
    },
    url: `${SITE_URL}/founder`,
    image: FOUNDER_IMAGE_URL,
    sameAs: [FOUNDER_LINKEDIN_URL, FOUNDER_GITHUB_URL],
    knowsAbout: ['Python', 'Backend Development', 'Machine Learning'],
  };
}

export const HOME_SEO: PageSeoMeta = {
  title: 'CoreSudo Labs | Software, AI/ML & Internships',
  description:
    'CoreSudo Labs builds modern web apps, Python backend systems, and AI/ML solutions while offering remote project-based internships with mentorship.',
  path: '/',
  type: 'website',
  jsonLd: [buildOrganizationJsonLd(), buildWebSiteJsonLd()],
};

export const ABOUT_SEO: PageSeoMeta = {
  title: 'About CoreSudo Labs | Story, Mission & Values',
  description:
    'Learn about CoreSudo Labs, a software development company and learning lab founded by Nasir Iqbal, combining client engineering with student mentorship.',
  path: '/about',
  type: 'website',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: 'About CoreSudo Labs',
      url: `${SITE_URL}/about`,
      description:
        'Learn about CoreSudo Labs, our story, mission, values, and founder Nasir Iqbal.',
      mainEntity: buildOrganizationJsonLd(),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ]),
  ],
};

export const FOUNDER_SEO: PageSeoMeta = {
  title: 'Nasir Iqbal - Founder of CoreSudo Labs | Python & Backend Developer',
  description:
    'Meet Nasir Iqbal, founder of CoreSudo Labs, Software Engineering student at The Islamia University of Bahawalpur, and Python/backend developer.',
  path: '/founder',
  type: 'profile',
  image: FOUNDER_IMAGE_URL,
  jsonLd: [
    buildFounderPersonJsonLd(),
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Founder', path: '/founder' },
    ]),
  ],
};

export const INTERNSHIPS_SEO: PageSeoMeta = {
  title: 'Remote Internships in Python, AI/ML & Web Development | CoreSudo Labs',
  description:
    'Explore 4-6 week remote internships in Python, AI/ML, Web Development, Data Analysis, UI/UX, and Cybersecurity with mentorship and verified certificates.',
  path: '/internships',
  type: 'website',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'CoreSudo Labs Remote Internship Tracks',
      itemListElement: INTERNSHIP_TRACKS.map((track, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${track.title} Internship`,
        url: `${SITE_URL}/internships/${track.slug}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: INTERNSHIPS_HUB_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Internships', path: '/internships' },
    ]),
  ],
};

export const CERTIFICATE_VERIFY_SEO: PageSeoMeta = {
  title: 'Verify Certificate | CoreSudo Labs',
  description:
    'Check the authenticity of a CoreSudo Labs internship completion certificate using its unique certificate ID.',
  path: '/certificate-verify',
  type: 'website',
  jsonLd: buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Verify Certificate', path: '/certificate-verify' },
  ]),
};

export const PRIVACY_SEO: PageSeoMeta = {
  title: 'Privacy Policy | CoreSudo Labs',
  description:
    'Read how CoreSudo Labs collects, uses, and protects your information on coresudolabs.dev, including cookies, advertising, and your privacy rights.',
  path: '/privacy-policy',
  type: 'website',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Privacy Policy',
      url: `${SITE_URL}/privacy-policy`,
      description:
        'Privacy Policy for CoreSudo Labs explaining data collection, cookies, third-party services, and user rights.',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy' },
    ]),
  ],
};

export const TERMS_SEO: PageSeoMeta = {
  title: 'Terms & Conditions | CoreSudo Labs',
  description:
    'Review the Terms & Conditions for using coresudolabs.dev, our software development services, and remote project-based internship programs.',
  path: '/terms',
  type: 'website',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Terms & Conditions',
      url: `${SITE_URL}/terms`,
      description:
        'Terms & Conditions governing website usage, services, and internship programs at CoreSudo Labs.',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: '/terms' },
    ]),
  ],
};

export const BLOG_LIST_SEO: PageSeoMeta = {
  title: 'Blog | CoreSudo Labs — Python, AI/ML & Career Guides',
  description:
    'Practical guides from CoreSudo Labs on Python development, AI & machine learning roadmaps, and how students can land remote tech internships.',
  path: '/blog',
  type: 'website',
  jsonLd: [
    {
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
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
    ]),
  ],
};

export const SERVICES_SEO: PageSeoMeta = {
  title: 'Software Development Services - Web, Python & AI | CoreSudo Labs',
  description:
    'CoreSudo Labs offers web development, Python backend, AI/ML, and custom software services. Get a free quote for your project.',
  path: '/services',
  type: 'website',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'CoreSudo Labs Software Development Services',
      itemListElement: SERVICE_OFFERINGS.map((service, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: service.title,
        description: service.shortDescription,
        url: service.linkHref
          ? `${SITE_URL}${service.linkHref}`
          : `${SITE_URL}/services#${service.id}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: SERVICES_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Services', path: '/services' },
    ]),
  ],
};

export const CONTACT_SEO: PageSeoMeta = {
  title: 'Contact CoreSudo Labs | Get a Free Project Quote',
  description:
    'Contact CoreSudo Labs to discuss your web development, Python backend, AI/ML, or custom software project. Reach us by form, email, or WhatsApp.',
  path: '/contact',
  type: 'website',
  jsonLd: [
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: 'Contact CoreSudo Labs',
      url: `${SITE_URL}/contact`,
      description:
        'Get in touch with CoreSudo Labs for project quotes, technical inquiries, or remote collaboration.',
    },
    buildBreadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ]),
  ],
};

export function getSeoForPath(rawPath: string): PageSeoMeta {
  const cleaned = rawPath.replace(/\/+$/, '');
  const path = cleaned === '' ? '/' : cleaned;

  if (path === '/') return HOME_SEO;
  if (path === '/services') return SERVICES_SEO;
  if (path === '/contact') return CONTACT_SEO;
  if (path === '/about') return ABOUT_SEO;
  if (path === '/founder') return FOUNDER_SEO;
  if (path === '/internships') return INTERNSHIPS_SEO;
  if (path === '/certificate-verify') return CERTIFICATE_VERIFY_SEO;
  if (path === '/privacy-policy') return PRIVACY_SEO;
  if (path === '/terms') return TERMS_SEO;
  if (path === '/blog') return BLOG_LIST_SEO;

  if (path.startsWith('/internships/')) {
    const slug = path.slice('/internships/'.length);
    const track = getInternshipTrackBySlug(slug);
    if (track) {
      return {
        title: track.metaTitle,
        description: track.metaDescription,
        path: `/internships/${track.slug}`,
        type: 'website',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: track.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Internships', path: '/internships' },
            { name: track.title, path: `/internships/${track.slug}` },
          ]),
        ],
      };
    }
  }

  if (path.startsWith('/blog/')) {
    const slug = path.slice('/blog/'.length);
    const post = getBlogPostBySlug(slug);
    if (post) {
      return {
        title: post.metaTitle,
        description: post.metaDescription,
        path: `/blog/${post.slug}`,
        type: 'article',
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.metaDescription,
            image: SITE_LOGO_URL,
            datePublished: post.dateIso,
            dateModified: post.dateIso,
            author: {
              '@type': 'Person',
              name: post.author,
              url: `${SITE_URL}/founder`,
            },
            publisher: {
              '@type': 'Organization',
              name: SITE_NAME,
              url: `${SITE_URL}/`,
              logo: {
                '@type': 'ImageObject',
                url: SITE_LOGO_URL,
              },
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': `${SITE_URL}/blog/${post.slug}`,
            },
          },
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: post.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ],
      };
    }
  }

  return {
    title: 'Page Not Found | CoreSudo Labs',
    description: 'The page you requested could not be found on CoreSudo Labs.',
    path,
    type: 'website',
  };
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

export function applyPageSeo(meta: PageSeoMeta): void {
  const normalizedPath = meta.path.startsWith('/') ? meta.path : `/${meta.path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const ogImage = meta.image || SITE_LOGO_URL;
  const ogType = meta.type || 'website';

  document.title = meta.title;
  setMetaTag('name', 'description', meta.description);
  setCanonicalLink(canonicalUrl);

  setMetaTag('property', 'og:type', ogType);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('property', 'og:site_name', SITE_NAME);
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:image', ogImage);

  setMetaTag('name', 'twitter:card', 'summary_large_image');
  setMetaTag('name', 'twitter:url', canonicalUrl);
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setMetaTag('name', 'twitter:image', ogImage);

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
