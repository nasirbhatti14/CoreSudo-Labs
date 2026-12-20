import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  CheckCircle2,
  Info,
  BookOpen,
  Users,
  Wrench,
  FolderGit2,
} from 'lucide-react';
import {
  INTERNSHIP_TRACKS,
  INTERNSHIP_STEPS,
  getInternshipTrackBySlug,
} from '../data/internshipTracks';
import { BLOG_POSTS } from '../data/blogPosts';
import { InternshipApplicationModal } from './InternshipApplicationModal';

interface InternshipTrackPageProps {
  slug: string;
  onNavigate: (href: string) => void;
}

export const InternshipTrackPage: React.FC<InternshipTrackPageProps> = ({
  slug,
  onNavigate,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const track = getInternshipTrackBySlug(slug);

  if (!track) {
    return (
      <div className="pt-32 pb-24 md:pt-40 md:pb-32 bg-[#F7F5F0] text-center">
        <div className="max-w-lg mx-auto px-4 space-y-5">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1C1C1C] font-display">
            Internship Track Not Found
          </h1>
          <p className="text-base text-[#4A4A4A] leading-relaxed">
            The internship track you requested does not exist. Explore all six remote tracks below.
          </p>
          <a
            href="/internships"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/internships');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>View All Internships</span>
          </a>
        </div>
      </div>
    );
  }

  const relatedTracks = INTERNSHIP_TRACKS.filter((t) =>
    track.relatedTrackSlugs.includes(t.slug)
  );
  const relatedPosts = BLOG_POSTS.filter((p) =>
    track.relatedBlogSlugs.includes(p.slug)
  );

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 md:space-y-14">
        {/* Header */}
        <header className="space-y-5 pb-8 border-b border-[#DDD8CC]">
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
                  href="/internships"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/internships');
                  }}
                  className="hover:text-[#0F4C4C] transition-colors"
                >
                  Internships
                </a>
              </li>
              <li aria-hidden="true" className="text-[#7A9A8B]">
                /
              </li>
              <li aria-current="page" className="text-[#0F4C4C] font-semibold">
                {track.title}
              </li>
            </ol>
          </nav>

          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
            <span>Track {track.number}</span>
            <span aria-hidden="true" className="text-[#7A9A8B]">·</span>
            <span>Remote · {track.duration}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display leading-[1.12] text-balance">
            {track.title} Internship at CoreSudo Labs
          </h1>

          <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed max-w-3xl">
            {track.overview}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors shadow-xs cursor-pointer"
            >
              <span>Apply Now</span>
              <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
            </button>
            <a
              href="/internships"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/internships');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>All Tracks</span>
            </a>
          </div>
        </header>

        {/* What You Will Learn */}
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            What You Will Learn
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm sm:text-base text-[#4A4A4A]">
            {track.whatYouLearn.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl p-4"
              >
                <CheckCircle2 className="w-4 h-4 text-[#0F4C4C] shrink-0 mt-1" aria-hidden="true" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Tools & Duration / Eligibility */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <section className="md:col-span-5 bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
              <Wrench className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
              <span>Tools &amp; Stack</span>
            </div>
            <h2 className="text-xl font-bold text-[#1C1C1C] font-display">
              Tools You Will Use
            </h2>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {track.tools.join(' · ')}
            </p>
          </section>

          <section className="md:col-span-7 bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
              <Users className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
              <span>Eligibility &amp; Schedule</span>
            </div>
            <h2 className="text-xl font-bold text-[#1C1C1C] font-display">
              Who Can Apply &amp; Duration
            </h2>
            <p className="text-sm text-[#4A4A4A] leading-relaxed">
              {track.whoCanApply}
            </p>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C4C] tabular-nums pt-1">
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span>Duration: {track.duration} (remote)</span>
            </div>
          </section>
        </div>

        {/* Real Project */}
        <section className="bg-[#0F4C4C] text-[#F7F5F0] rounded-3xl p-8 sm:p-10 space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A9A8B]">
            <FolderGit2 className="w-4 h-4" aria-hidden="true" />
            <span>Capstone Deliverable</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold !text-[#F7F5F0] font-display">
            Real Project: {track.realProject.title}
          </h2>
          <p className="text-base text-[#F7F5F0]/90 leading-relaxed max-w-3xl">
            {track.realProject.description}
          </p>
          <ul className="space-y-2 text-sm text-[#F7F5F0]/90 pt-2">
            {track.realProject.deliverables.map((del) => (
              <li key={del} className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#7A9A8B] mt-2 shrink-0" />
                <span>{del}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* How It Works */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            How It Works
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {INTERNSHIP_STEPS.map((item) => (
              <li key={item.step} className="pt-4 border-t border-[#DDD8CC] space-y-1.5">
                <span className="font-mono text-xs font-bold text-[#0F4C4C]">
                  Step {item.step}
                </span>
                <h3 className="text-base font-bold text-[#1C1C1C] font-display">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>

          <div className="flex items-start gap-3 text-sm text-[#4A4A4A] bg-[#EFEBE3] border border-[#DDD8CC] rounded-xl p-4">
            <Info className="w-4 h-4 text-[#0F4C4C] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              This internship is remote, unpaid, and educational. A small certificate processing fee applies only after successful completion of the program.
            </p>
          </div>
        </section>

        {/* Track FAQ */}
        <section className="space-y-5">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {track.faqs.map((faq) => (
              <div
                key={faq.question}
                className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-5 sm:p-6 space-y-2"
              >
                <h3 className="text-base sm:text-lg font-bold text-[#1C1C1C] font-display">
                  {faq.question}
                </h3>
                <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Apply CTA & Services Cross-Link */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors shadow-xs cursor-pointer"
          >
            <span>Apply for {track.title}</span>
            <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
          </button>

          <a
            href={
              track.slug === 'python-development'
                ? '/services#python-backend'
                : track.slug === 'ai-machine-learning' || track.slug === 'data-analysis'
                ? '/services#ai-machine-learning'
                : track.slug === 'web-development'
                ? '/services#web-development'
                : track.slug === 'ui-ux-design'
                ? '/services#ui-ux-redesign'
                : '/services'
            }
            onClick={(e) => {
              e.preventDefault();
              onNavigate(
                track.slug === 'python-development'
                  ? '/services#python-backend'
                  : track.slug === 'ai-machine-learning' || track.slug === 'data-analysis'
                  ? '/services#ai-machine-learning'
                  : track.slug === 'web-development'
                  ? '/services#web-development'
                  : track.slug === 'ui-ux-design'
                  ? '/services#ui-ux-redesign'
                  : '/services'
              );
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C4C] hover:text-[#0A3737] hover:underline underline-offset-4 transition-colors"
          >
            <span>Need a client project built? View our services</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        {/* Related Tracks & Blog Posts */}
        <div className="pt-10 border-t border-[#DDD8CC] grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#1C1C1C] font-display">
              Related Tracks
            </h2>
            <div className="space-y-3">
              {relatedTracks.map((rt) => (
                <a
                  key={rt.slug}
                  href={`/internships/${rt.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/internships/${rt.slug}`);
                  }}
                  className="block bg-[#EFEBE3] border border-[#DDD8CC] hover:border-[#7A9A8B] rounded-xl p-4 transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1C1C1C] group-hover:text-[#0F4C4C] font-display">
                      {rt.title}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-[#4A4A4A] mt-1">{rt.duration} · Remote</p>
                </a>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-bold text-[#1C1C1C] font-display">
              Related Blog Guides
            </h2>
            <div className="space-y-3">
              {relatedPosts.map((post) => (
                <a
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/blog/${post.slug}`);
                  }}
                  className="block bg-[#EFEBE3] border border-[#DDD8CC] hover:border-[#7A9A8B] rounded-xl p-4 transition-colors group"
                >
                  <div className="flex items-start gap-2.5">
                    <BookOpen className="w-4 h-4 text-[#0F4C4C] shrink-0 mt-1" aria-hidden="true" />
                    <div>
                      <div className="font-bold text-sm text-[#1C1C1C] group-hover:text-[#0F4C4C] font-display leading-snug">
                        {post.title}
                      </div>
                      <p className="text-xs text-[#4A4A4A] mt-1">{post.readTime}</p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>

      <InternshipApplicationModal
        isOpen={modalOpen}
        initialTrack={track.title}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};
