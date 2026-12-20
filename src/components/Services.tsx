import React from 'react';
import {
  Globe,
  Terminal,
  Brain,
  Monitor,
  Layers,
  LayoutTemplate,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';
import { SERVICE_OFFERINGS } from '../data/services';

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'web-development': Globe,
  'python-backend': Terminal,
  'ai-machine-learning': Brain,
  'desktop-management': Monitor,
  'custom-web-apps': Layers,
  'ui-ux-redesign': LayoutTemplate,
  'training-internships': GraduationCap,
};

interface ServicesProps {
  onNavigate?: (href: string) => void;
}

export const Services: React.FC<ServicesProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(href);
  };

  const coreServices = SERVICE_OFFERINGS.filter((s) => s.id !== 'training-internships');
  const trainingService = SERVICE_OFFERINGS.find((s) => s.id === 'training-internships');

  return (
    <section id="services" className="py-24 md:py-32 bg-[#F7F5F0] border-t border-[#DDD8CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 md:mb-16 text-left">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-3">
              <span>Services</span>
              <span aria-hidden="true" className="text-[#7A9A8B]">
                ·
              </span>
              <span>What We Build</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance">
              Practical software tailored to your goals.
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
              Modern websites, backend systems, desktop apps, and AI-powered tools for startups, small businesses, and individuals.
            </p>
          </div>

          <a
            href="/services"
            onClick={(e) => handleLink(e, '/services')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors shadow-xs shrink-0 self-start md:self-auto"
          >
            <span>View all services</span>
            <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
          </a>
        </div>

        {/* Service Cards Grid (Icon, Title, One-line description) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
          {coreServices.map((service) => {
            const IconComponent = SERVICE_ICONS[service.id] || Globe;
            return (
              <a
                key={service.id}
                href={`/services#${service.id}`}
                onClick={(e) => handleLink(e, `/services#${service.id}`)}
                className="group bg-[#EFEBE3] rounded-2xl p-6 sm:p-7 border border-[#DDD8CC] hover:border-[#7A9A8B] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] group-hover:bg-[#0F4C4C] group-hover:text-[#F7F5F0] transition-colors">
                      <IconComponent className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#7A9A8B] tracking-wider">
                      {service.number}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-[#1C1C1C] group-hover:text-[#0F4C4C] transition-colors font-display">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#4A4A4A] leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Training & Internships row */}
        {trainingService && (
          <div className="mt-6 rounded-2xl bg-[#EFEBE3] border border-[#DDD8CC] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 text-left">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] shrink-0">
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg sm:text-xl font-bold text-[#1C1C1C] font-display">
                  {trainingService.title}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  {trainingService.shortDescription}
                </p>
              </div>
            </div>
            <a
              href="/internships"
              onClick={(e) => handleLink(e, '/internships')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C4C] hover:text-[#0A3737] shrink-0 hover:underline underline-offset-4"
            >
              <span>View Internships</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
