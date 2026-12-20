import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { getSeoForPath, SITE_URL, SITE_NAME, SITE_LOGO_URL } from './lib/seo';
import { INTERNSHIP_TRACKS } from './data/internshipTracks';
import { BLOG_POSTS } from './data/blogPosts';

export { getSeoForPath, SITE_URL, SITE_NAME, SITE_LOGO_URL };

export function getPrerenderRoutes(): string[] {
  return [
    '/',
    '/services',
    '/contact',
    '/about',
    '/founder',
    '/internships',
    ...INTERNSHIP_TRACKS.map((track) => `/internships/${track.slug}`),
    '/blog',
    ...BLOG_POSTS.map((post) => `/blog/${post.slug}`),
    '/certificate-verify',
    '/privacy-policy',
    '/terms',
  ];
}

export function render(url: string): string {
  return renderToString(<App initialPath={url} />);
}
