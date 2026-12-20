import React, { useState } from 'react';
import {
  Terminal,
  Brain,
  Globe,
  BarChart3,
  PenTool,
  ShieldCheck,
  Clock,
  ArrowRight,
  FolderGit2,
  Users,
  Award,
  Briefcase,
  Info,
} from 'lucide-react';
import {
  INTERNSHIP_TRACKS,
  INTERNSHIP_BENEFITS,
  INTERNSHIP_STEPS,
  INTERNSHIPS_HUB_FAQS,
} from '../data/internshipTracks';
import { InternshipApplicationModal } from './InternshipApplicationModal';

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'python-development': Terminal,
  'ai-machine-learning': Brain,
  'web-development': Globe,
  'data-analysis': BarChart3,
  'ui-ux-design': PenTool,
  'cybersecurity-basics': ShieldCheck,
};

const BENEFIT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'real-projects': FolderGit2,
  'mentor-guidance': Users,
  'verified-certificate': Award,
  'portfolio-experience': Briefcase,
};

interface InternshipsPageProps {
  onNavigate: (href: string) => void;
}

export const InternshipsPage: React.FC<InternshipsPageProps> = ({ onNavigate }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState(INTERNSHIP_TRACKS[0].title);

  const openModal = (trackTitle: string) => {
    setSelectedTrack(trackTitle);
    setModalOpen(true);
  };

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-20">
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
                Internships
              </li>
            </ol>
          </nav>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance">
            Internship Programs at CoreSudo Labs
          </h1>
          <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            Learn by working on real projects with mentorship and earn a verified certificate. Choose a track below to read the full syllabus or apply directly.
          </p>
        </header>

        {/* 6 Track Cards */}
        <section aria-label="Available internship tracks">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {INTERNSHIP_TRACKS.map((track) => {
              const IconComponent = TRACK_ICONS[track.slug] || Terminal;
              return (
                <article
                  key={track.slug}
                  className="group relative bg-[#EFEBE3] rounded-2xl p-7 sm:p-8 border border-[#DDD8CC] transition-all duration-200 hover:-translate-y-1 hover:border-[#7A9A8B] hover:shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-13 h-13 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-[#F7F5F0] transition-colors duration-200 shadow-xs">
                        <IconComponent className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="font-mono tabular-nums text-sm font-bold text-[#7A9A8B] tracking-wider">
                        {track.number}
                      </span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-[#1C1C1C] mb-3 group-hover:text-[#0F4C4C] transition-colors font-display">
                      <a
                        href={`/internships/${track.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/internships/${track.slug}`);
                        }}
                      >
                        {track.title}
                      </a>
                    </h2>

                    <p className="text-[#4A4A4A] leading-relaxed text-sm mb-5 font-normal">
                      {track.shortDescription}
                    </p>

                    <p className="text-xs text-[#4A4A4A] leading-relaxed pb-5 border-b border-[#DDD8CC]">
                      {track.focusAreas.join(' · ')}
                    </p>
                  </div>

                  <div className="pt-5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#4A4A4A] tabular-nums whitespace-nowrap shrink-0">
                        <Clock className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                        <span>{track.duration}</span>
                      </div>

                      <a
                        href={`/internships/${track.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/internships/${track.slug}`);
                        }}
                        className="text-xs font-semibold text-[#0F4C4C] hover:underline underline-offset-2 whitespace-nowrap"
                      >
                        View details
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={() => openModal(track.title)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors duration-200 active:scale-[0.98] cursor-pointer"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* What You Get */}
        <section className="bg-[#EFEBE3] rounded-3xl p-8 sm:p-10 lg:p-12 border border-[#DDD8CC]">
          <div className="mb-8">
            <div className="text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-2">
              Program Outcomes
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
              What You Get
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pt-6 border-t border-[#DDD8CC]">
            {INTERNSHIP_BENEFITS.map((item) => {
              const IconComponent = BENEFIT_ICONS[item.key] || FolderGit2;
              return (
                <div key={item.title} className="space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C]">
                    <IconComponent className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-[#1C1C1C] font-display">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section>
          <div className="mb-10">
            <div className="text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-2">
              Application Journey
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
              How It Works
            </h2>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
            {INTERNSHIP_STEPS.map((item) => (
              <li key={item.step} className="pt-5 border-t border-[#DDD8CC] flex flex-col gap-2">
                <span className="font-mono tabular-nums text-xs font-bold text-[#0F4C4C] tracking-wider">
                  Step {item.step}
                </span>
                <h3 className="text-lg font-bold text-[#1C1C1C] font-display">{item.title}</h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">{item.description}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 pt-6 border-t border-[#DDD8CC] flex items-start gap-3 text-sm text-[#4A4A4A]">
            <Info className="w-4 h-4 text-[#0F4C4C] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              Internships are remote, unpaid, educational, and open to students and fresh graduates. A small certificate processing fee applies only after successful completion. Already finished?{' '}
              <a
                href="/certificate-verify"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/certificate-verify');
                }}
                className="text-[#0F4C4C] font-semibold underline underline-offset-2"
              >
                Verify a certificate
              </a>
              .
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {INTERNSHIPS_HUB_FAQS.map((faq) => (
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
      </div>

      <InternshipApplicationModal
        isOpen={modalOpen}
        initialTrack={selectedTrack}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};
