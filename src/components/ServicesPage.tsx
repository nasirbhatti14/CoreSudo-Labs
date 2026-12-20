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
  CheckCircle2,
  Code2,
  MessageSquareText,
  Clock,
  LifeBuoy,
} from 'lucide-react';
import {
  SERVICE_OFFERINGS,
  HOW_WE_WORK_STEPS,
  WHY_CORESUDO_POINTS,
  SERVICES_FAQS,
} from '../data/services';

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'web-development': Globe,
  'python-backend': Terminal,
  'ai-machine-learning': Brain,
  'desktop-management': Monitor,
  'custom-web-apps': Layers,
  'ui-ux-redesign': LayoutTemplate,
  'training-internships': GraduationCap,
};

const WHY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'clean-code': Code2,
  'clear-communication': MessageSquareText,
  'on-time-delivery': Clock,
  'post-delivery-support': LifeBuoy,
};

interface ServicesPageProps {
  onNavigate: (href: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
        {/* Page Header */}
        <header className="max-w-3xl space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-[#4A4A4A]">
            <ol className="flex items-center gap-2">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLink(e, '/')}
                  className="hover:text-[#0F4C4C] transition-colors"
                >
                  Home
                </a>
              </li>
              <li aria-hidden="true" className="text-[#7A9A8B]">
                /
              </li>
              <li aria-current="page" className="text-[#0F4C4C] font-semibold">
                Services
              </li>
            </ol>
          </nav>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance leading-[1.12]">
            Software Development Services | CoreSudo Labs
          </h1>
          <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            CoreSudo Labs builds modern websites, backend systems, desktop apps, and AI-powered tools for startups, small businesses, and individuals.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href="/contact"
              onClick={(e) => handleLink(e, '/contact')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors shadow-xs"
            >
              <span>Get a Free Quote</span>
              <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
            </a>
            <a
              href="/internships"
              onClick={(e) => handleLink(e, '/internships')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
            >
              <span>View Internships</span>
            </a>
          </div>
        </header>

        {/* Service Cards / Sections */}
        <section aria-label="Our services" className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {SERVICE_OFFERINGS.map((service) => {
              const Icon = SERVICE_ICONS[service.id] || Globe;
              const isTraining = service.id === 'training-internships';
              return (
                <article
                  key={service.id}
                  id={service.id}
                  className={`scroll-mt-28 rounded-2xl p-7 sm:p-8 border flex flex-col justify-between space-y-6 ${
                    isTraining
                      ? 'lg:col-span-2 bg-[#0F4C4C] border-[#0F4C4C] text-[#F7F5F0]'
                      : 'bg-[#EFEBE3] border-[#DDD8CC]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                          isTraining
                            ? 'bg-[#F7F5F0]/10 border-[#F7F5F0]/20 text-[#7A9A8B]'
                            : 'bg-[#F7F5F0] border-[#DDD8CC] text-[#0F4C4C]'
                        }`}
                      >
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span
                        className={`font-mono text-sm font-bold tracking-wider ${
                          isTraining ? 'text-[#7A9A8B]' : 'text-[#7A9A8B]'
                        }`}
                      >
                        {service.number}
                      </span>
                    </div>

                    <h2
                      className={`text-2xl font-bold font-display leading-snug ${
                        isTraining ? '!text-[#F7F5F0]' : 'text-[#1C1C1C]'
                      }`}
                    >
                      {service.title}
                    </h2>

                    <p
                      className={`text-sm sm:text-base leading-relaxed ${
                        isTraining ? 'text-[#F7F5F0]/90 max-w-3xl' : 'text-[#4A4A4A]'
                      }`}
                    >
                      {service.description}
                    </p>

                    <div
                      className={`pt-4 border-t ${
                        isTraining ? 'border-[#F7F5F0]/20' : 'border-[#DDD8CC]'
                      }`}
                    >
                      <h3
                        className={`text-xs font-bold uppercase tracking-wider mb-3 ${
                          isTraining ? 'text-[#7A9A8B]' : 'text-[#0F4C4C]'
                        }`}
                      >
                        What&apos;s included
                      </h3>
                      <ul
                        className={`space-y-2 text-sm ${
                          isTraining
                            ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 space-y-0 text-[#F7F5F0]/90'
                            : 'text-[#4A4A4A]'
                        }`}
                      >
                        {service.included.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 mt-0.5 ${
                                isTraining ? 'text-[#7A9A8B]' : 'text-[#0F4C4C]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="leading-relaxed">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2">
                    {service.linkHref ? (
                      <a
                        href={service.linkHref}
                        onClick={(e) => handleLink(e, service.linkHref!)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0F4C4C] bg-[#F7F5F0] hover:bg-[#EFEBE3] transition-colors"
                      >
                        <span>{service.linkLabel || 'Learn More'}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <a
                        href="/contact"
                        onClick={(e) => handleLink(e, '/contact')}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C4C] hover:text-[#0A3737] hover:underline underline-offset-4 transition-colors"
                      >
                        <span>Request a quote for {service.title}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* How We Work */}
        <section className="pt-12 border-t border-[#DDD8CC] space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
              How We Work
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              A clear, four-step process so you always know what is being built and what comes next.
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {HOW_WE_WORK_STEPS.map((item) => (
              <li
                key={item.step}
                className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-6 space-y-2.5"
              >
                <span className="font-mono text-xs font-bold text-[#0F4C4C] tracking-wider">
                  Step {item.step}
                </span>
                <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                  {item.title}
                </h3>
                <p className="text-sm text-[#4A4A4A] leading-relaxed">
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Why CoreSudo Labs */}
        <section className="pt-12 border-t border-[#DDD8CC] space-y-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            Why CoreSudo Labs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CORESUDO_POINTS.map((point) => {
              const Icon = WHY_ICONS[point.id] || Code2;
              return (
                <div key={point.id} className="space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-[#EFEBE3] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                    {point.title}
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {point.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-3xl pt-8 border-t border-[#DDD8CC] space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {SERVICES_FAQS.map((faq) => (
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

        {/* Bottom CTA */}
        <section className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
              Have a project in mind?
            </h2>
            <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
              Tell us about your idea, requirements, or existing website, and we will get back to you with a straightforward plan and free quote.
            </p>
          </div>
          <a
            href="/contact"
            onClick={(e) => handleLink(e, '/contact')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors shadow-xs shrink-0 w-full sm:w-auto"
          >
            <span>Get a Free Quote</span>
            <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
};
