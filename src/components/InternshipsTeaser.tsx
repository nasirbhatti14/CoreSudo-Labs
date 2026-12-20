import React from 'react';
import {
  Terminal,
  Brain,
  Globe,
  BarChart3,
  PenTool,
  ShieldCheck,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { INTERNSHIP_TRACKS } from '../data/internshipTracks';

const TRACK_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'python-development': Terminal,
  'ai-machine-learning': Brain,
  'web-development': Globe,
  'data-analysis': BarChart3,
  'ui-ux-design': PenTool,
  'cybersecurity-basics': ShieldCheck,
};

interface InternshipsTeaserProps {
  onNavigate: (href: string) => void;
}

export const InternshipsTeaser: React.FC<InternshipsTeaserProps> = ({ onNavigate }) => {
  return (
    <section
      id="internships"
      className="py-24 md:py-32 bg-[#F7F5F0] border-t border-[#DDD8CC]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 text-left">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-3">
              <span>Career Development</span>
              <span aria-hidden="true" className="text-[#7A9A8B]">·</span>
              <span>Remote Tracks</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance">
              Internship Programs
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
              Learn by working on real projects with mentorship and earn a verified certificate. Remote, educational, and open to students and fresh graduates.
            </p>
          </div>

          <a
            href="/internships"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/internships');
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <span>View all internships</span>
            <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 text-left">
          {INTERNSHIP_TRACKS.map((track) => {
            const IconComponent = TRACK_ICONS[track.slug] || Terminal;
            return (
              <a
                key={track.slug}
                href={`/internships/${track.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/internships/${track.slug}`);
                }}
                className="group bg-[#EFEBE3] rounded-2xl p-6 border border-[#DDD8CC] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7A9A8B] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-[#F7F5F0] transition-colors">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#7A9A8B]">
                      {track.number}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1C1C1C] group-hover:text-[#0F4C4C] transition-colors font-display">
                    {track.title}
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {track.shortDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#DDD8CC] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#4A4A4A] font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#7A9A8B]" aria-hidden="true" />
                    <span>{track.duration}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C4C]">
                    <span>Explore track</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
};
