import React from 'react';
import {
  ArrowRight,
  Clock,
  Calendar,
  Terminal,
  GraduationCap,
  Brain,
  Globe,
  GitBranch,
  Server,
  Briefcase,
  BarChart3,
} from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/blogPosts';

interface BlogListPageProps {
  onNavigate: (href: string) => void;
}

const getPostIcon = (slug: string) => {
  if (slug.includes('portfolio-website')) return Globe;
  if (slug.includes('git-and-github')) return GitBranch;
  if (slug.includes('fastapi-vs-django')) return Server;
  if (slug.includes('freelancing')) return Briefcase;
  if (slug.includes('used-car-price-prediction')) return BarChart3;
  if (slug.includes('python')) return Terminal;
  if (slug.includes('ai-machine-learning')) return Brain;
  return GraduationCap;
};

export const BlogListPage: React.FC<BlogListPageProps> = ({ onNavigate }) => {
  const handlePostClick = (e: React.MouseEvent<HTMLAnchorElement>, post: BlogPost) => {
    e.preventDefault();
    onNavigate(`/blog/${post.slug}`);
  };

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 md:space-y-16">
        {/* Header */}
        <header className="max-w-3xl space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-[#4A4A4A]">
            <ol className="flex items-center gap-2">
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
              <li aria-current="page" className="text-[#0F4C4C] font-semibold">
                Blog
              </li>
            </ol>
          </nav>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance">
            CoreSudo Labs Blog
          </h1>
          <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            Practical roadmaps, career guides, and engineering insights to help students and developers learn by building real projects.
          </p>
        </header>

        {/* Articles Grid */}
        <section aria-label="Blog articles" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {BLOG_POSTS.map((post) => {
            const Icon = getPostIcon(post.slug);
            return (
              <article
                key={post.slug}
                className="group bg-[#EFEBE3] rounded-2xl p-7 sm:p-8 border border-[#DDD8CC] flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:border-[#7A9A8B] hover:shadow-sm"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-[#F7F5F0] transition-colors">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-[#0F4C4C]">
                      {post.category}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-[#1C1C1C] font-display leading-snug group-hover:text-[#0F4C4C] transition-colors">
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => handlePostClick(e, post)}
                      className="focus:outline-none"
                    >
                      {post.title}
                    </a>
                  </h2>

                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-[#DDD8CC] space-y-4">
                  <div className="flex items-center gap-4 text-xs text-[#4A4A4A]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#7A9A8B]" aria-hidden="true" />
                      <time dateTime={post.dateIso}>{post.dateDisplay}</time>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#7A9A8B]" aria-hidden="true" />
                      <span>{post.readTime}</span>
                    </span>
                  </div>

                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => handlePostClick(e, post)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C4C] hover:text-[#0A3737] transition-colors"
                  >
                    <span>Read Article</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </article>
            );
          })}
        </section>

        {/* Bottom CTA */}
        <section className="bg-[#EFEBE3] rounded-3xl p-8 sm:p-10 border border-[#DDD8CC] flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Ready to practice on real projects?
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              Apply for a remote, project-based internship at CoreSudo Labs with mentor guidance and a verified certificate.
            </p>
          </div>
          <a
            href="/#internships"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/#internships');
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore Internships</span>
            <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
};
