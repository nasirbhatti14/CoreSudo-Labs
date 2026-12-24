import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  List,
  GraduationCap,
} from 'lucide-react';
import { BLOG_POSTS, getBlogPostBySlug } from '../data/blogPosts';
import founderFallbackImage from '../assets/images/founder_nasir_iqbal_1790547737645.jpg';

interface BlogPostPageProps {
  slug: string;
  onNavigate: (href: string) => void;
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ slug, onNavigate }) => {
  const [authorImgError, setAuthorImgError] = useState(false);
  const [authorPhoto, setAuthorPhoto] = useState<string>('/founder.jpg');

  const post = getBlogPostBySlug(slug);

  const handleAuthorImgError = () => {
    if (authorPhoto === '/founder.jpg') {
      setAuthorPhoto(founderFallbackImage);
    } else {
      setAuthorImgError(true);
    }
  };

  if (!post) {
    return (
      <div className="pt-32 pb-24 md:pt-40 md:pb-32 bg-[#F7F5F0] text-center">
        <div className="max-w-lg mx-auto px-4 space-y-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1C1C] font-display">
            Article Not Found
          </h1>
          <p className="text-base text-[#4A4A4A] leading-relaxed">
            The blog post you are looking for does not exist or may have been moved.
          </p>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Blog</span>
          </a>
        </div>
      </div>
    );
  }

  const legacyRelatedMap: Record<string, string[]> = {
    'python-developer-roadmap-for-beginners': [
      'fastapi-vs-django-which-should-you-learn',
      'git-and-github-for-beginners',
    ],
    'how-to-get-a-remote-internship-as-a-student': [
      'how-to-build-a-portfolio-website-for-developers',
      'how-to-start-freelancing-as-a-student',
    ],
    'ai-machine-learning-roadmap-for-beginners': [
      'used-car-price-prediction-machine-learning-project',
      'fastapi-vs-django-which-should-you-learn',
    ],
  };

  const targetRelatedSlugs = post.relatedSlugs ?? legacyRelatedMap[post.slug];
  const relatedPosts = targetRelatedSlugs
    ? targetRelatedSlugs
        .map((s) => BLOG_POSTS.find((p) => p.slug === s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
    : BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 2);

  const ctaHref =
    post.ctaHref ??
    (post.slug === 'python-developer-roadmap-for-beginners'
      ? '/internships/python-development'
      : post.slug === 'ai-machine-learning-roadmap-for-beginners'
      ? '/internships/ai-machine-learning'
      : '/internships');

  const serviceLink =
    post.serviceLink ??
    (post.slug === 'python-developer-roadmap-for-beginners'
      ? {
          href: '/services#python-backend',
          label: 'Python and Backend Development services',
        }
      : post.slug === 'ai-machine-learning-roadmap-for-beginners'
      ? {
          href: '/services#ai-machine-learning',
          label: 'AI and Machine Learning services',
        }
      : {
          href: '/services',
          label: 'software development services',
        });

  const tocItems = [
    ...post.sections.map((section) => ({
      id: section.id,
      heading: section.heading,
    })),
    {
      id: 'frequently-asked-questions',
      heading: 'Frequently Asked Questions',
    },
  ];

  const handleTocClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      const top = target.getBoundingClientRect().top + window.pageYOffset - 96;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: 'smooth',
      });
      window.history.replaceState(null, '', `/blog/${post.slug}#${id}`);
    }
  };

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-[720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back link */}
        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/blog');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>All Articles</span>
        </a>

        {/* Article */}
        <article className="space-y-10">
          {/* Header */}
          <header className="space-y-5 pb-8 border-b border-[#DDD8CC]">
            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-[#4A4A4A]">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <a
                    href="/"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/');
                    }}
                    className="hover:text-[#0F4C4C] transition-colors"
                  >
                    Home
                  </a>
                </li>
                <li aria-hidden="true" className="text-[#7A9A8B]">
                  /
                </li>
                <li>
                  <a
                    href="/blog"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/blog');
                    }}
                    className="hover:text-[#0F4C4C] transition-colors"
                  >
                    Blog
                  </a>
                </li>
                <li aria-hidden="true" className="text-[#7A9A8B]">
                  /
                </li>
                <li aria-current="page" className="text-[#0F4C4C] font-semibold">
                  {post.title}
                </li>
              </ol>
            </nav>

            <div className="text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
              {post.category}
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-[2.65rem] font-extrabold text-[#1C1C1C] tracking-tight font-display leading-[1.15] text-balance">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#4A4A4A]">
              <span className="inline-flex items-center gap-1.5">
                <User className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                <span>{post.author}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                <time dateTime={post.dateIso}>{post.dateDisplay}</time>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                <span>{post.readTime}</span>
              </span>
            </div>

            <p className="text-base sm:text-[1.0625rem] text-[#4A4A4A] leading-[1.78] pt-2">
              {post.intro}
            </p>
          </header>

          {/* Key Takeaways */}
          <aside
            aria-label="Key Takeaways"
            className="bg-[#EFEBE3] border border-[#DDD8CC] border-l-4 border-l-[#0F4C4C] rounded-2xl p-6 sm:p-7 space-y-3.5"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F4C4C] uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-[#0F4C4C] shrink-0" aria-hidden="true" />
              <span>Key Takeaways</span>
            </div>
            <ul className="space-y-2.5 text-sm sm:text-[0.95rem] text-[#1C1C1C] leading-relaxed">
              {post.keyTakeaways.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2 shrink-0"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </aside>

          {/* Table of Contents */}
          <nav
            aria-label="Table of Contents"
            className="bg-[#EFEBE3]/70 border border-[#DDD8CC] rounded-2xl p-6 space-y-3"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#1C1C1C] font-display">
              <List className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
              <span>Table of Contents</span>
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm list-decimal list-inside marker:text-[#7A9A8B] marker:font-mono marker:text-xs">
              {tocItems.map((item) => (
                <li key={item.id} className="text-[#4A4A4A]">
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleTocClick(e, item.id)}
                    className="hover:text-[#0F4C4C] hover:underline underline-offset-2 transition-colors"
                  >
                    {item.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* Article Body Sections */}
          <div className="space-y-10">
            {post.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 space-y-4"
              >
                <h2 className="text-2xl sm:text-[1.65rem] font-bold text-[#1C1C1C] font-display leading-snug">
                  {section.heading}
                </h2>

                {section.paragraphs?.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-[1.0625rem] text-[#4A4A4A] leading-[1.78]"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.code && (
                  <pre className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl p-4 sm:p-5 overflow-x-auto text-xs sm:text-sm text-[#1C1C1C] font-mono leading-relaxed">
                    <code>{section.code}</code>
                  </pre>
                )}

                {section.subsections && (
                  <div className="space-y-4 pt-1">
                    {section.subsections.map((sub) => (
                      <div
                        key={sub.heading}
                        className="pl-4 border-l-2 border-[#DDD8CC] space-y-2"
                      >
                        <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                          {sub.heading}
                        </h3>
                        <p className="text-base text-[#4A4A4A] leading-[1.72]">
                          {sub.body}
                        </p>
                        {sub.code && (
                          <pre className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl p-4 overflow-x-auto text-xs sm:text-sm text-[#1C1C1C] font-mono leading-relaxed">
                            <code>{sub.code}</code>
                          </pre>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {section.templateQuote && (
                  <blockquote className="bg-[#EFEBE3] border border-[#DDD8CC] border-l-4 border-l-[#0F4C4C] rounded-xl p-5 sm:p-6 text-sm sm:text-base text-[#1C1C1C] leading-relaxed font-normal italic">
                    &ldquo;{section.templateQuote}&rdquo;
                  </blockquote>
                )}

                {section.bullets && (
                  <ul className="space-y-2.5 pl-1 text-base text-[#4A4A4A] leading-[1.72]">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.orderedList && (
                  <ol className="space-y-2.5 pl-1 text-base text-[#4A4A4A] leading-[1.72] list-decimal list-inside marker:text-[#0F4C4C] marker:font-semibold">
                    {section.orderedList.map((item) => (
                      <li key={item} className="pl-1">
                        {item}
                      </li>
                    ))}
                  </ol>
                )}

                {section.closingParagraph && (
                  <p className="text-base sm:text-[1.0625rem] text-[#4A4A4A] leading-[1.78]">
                    {section.closingParagraph}
                  </p>
                )}

                {section.inlineLinks && section.inlineLinks.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {section.inlineLinks.map((link) => (
                      <p key={link.href} className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                        {link.prefix ? `${link.prefix} ` : ''}
                        <a
                          href={link.href}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(link.href);
                          }}
                          className="font-semibold text-[#0F4C4C] hover:text-[#0A3737] underline underline-offset-4 transition-colors"
                        >
                          {link.label}
                        </a>
                        .
                      </p>
                    ))}
                  </div>
                )}
              </section>
            ))}

            {/* FAQ Section */}
            <section
              id="frequently-asked-questions"
              className="scroll-mt-24 pt-6 border-t border-[#DDD8CC] space-y-5"
            >
              <h2 className="text-2xl sm:text-[1.65rem] font-bold text-[#1C1C1C] font-display leading-snug">
                Frequently Asked Questions
              </h2>
              <div className="space-y-4">
                {post.faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5 sm:p-6 space-y-2"
                  >
                    <h3 className="text-base sm:text-lg font-bold text-[#1C1C1C] font-display leading-snug">
                      {faq.question}
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Internships Call-To-Action Card */}
          <aside className="bg-[#0F4C4C] text-[#F7F5F0] rounded-3xl p-7 sm:p-9 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A9A8B]">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>CoreSudo Labs Internships</span>
            </div>
            <h2 className="text-2xl font-bold !text-[#F7F5F0] font-display leading-snug">
              {post.ctaTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#F7F5F0]/90 leading-relaxed">
              {post.ctaDescription}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <a
                href={ctaHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(ctaHref);
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#0F4C4C] bg-[#F7F5F0] hover:bg-[#EFEBE3] transition-colors"
              >
                <span>{post.ctaButtonLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={serviceLink.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(serviceLink.href);
                }}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F7F5F0]/90 hover:text-[#F7F5F0] underline underline-offset-4 transition-colors"
              >
                <span>Explore {serviceLink.label}</span>
              </a>
            </div>
          </aside>

          {/* Author Box */}
          <aside
            aria-label="About the author"
            className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          >
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#0F4C4C] bg-[#F7F5F0] shrink-0">
              {!authorImgError ? (
                <img
                  src={authorPhoto}
                  alt="Nasir Iqbal, Founder of CoreSudo Labs"
                  referrerPolicy="no-referrer"
                  onError={handleAuthorImgError}
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#E5DFD4] text-[#0F4C4C] font-bold font-display text-lg">
                  NI
                </div>
              )}
            </div>
            <div className="space-y-1">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
                About the Author
              </div>
              <p className="text-sm sm:text-base text-[#1C1C1C] leading-relaxed">
                {post.authorBio}
              </p>
            </div>
          </aside>
        </article>

        {/* Related Posts */}
        <section
          aria-labelledby="related-posts-heading"
          className="mt-16 pt-12 border-t border-[#DDD8CC] space-y-6"
        >
          <h2
            id="related-posts-heading"
            className="text-2xl font-bold text-[#1C1C1C] font-display"
          >
            Related Posts
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {relatedPosts.map((related) => (
              <article
                key={related.slug}
                className="group bg-[#EFEBE3] rounded-2xl p-6 border border-[#DDD8CC] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7A9A8B]"
              >
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#0F4C4C]">
                    {related.category}
                  </div>
                  <h3 className="text-lg font-bold text-[#1C1C1C] font-display leading-snug group-hover:text-[#0F4C4C] transition-colors">
                    <a
                      href={`/blog/${related.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/blog/${related.slug}`);
                      }}
                    >
                      {related.title}
                    </a>
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed line-clamp-2">
                    {related.excerpt}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-[#DDD8CC] flex items-center justify-between text-xs text-[#4A4A4A]">
                  <span>{related.readTime}</span>
                  <a
                    href={`/blog/${related.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/blog/${related.slug}`);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#0F4C4C] hover:text-[#0A3737]"
                  >
                    <span>Read</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
