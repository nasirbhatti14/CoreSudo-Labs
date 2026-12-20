import React, { useState } from 'react';
import {
  ArrowRight,
  Globe,
  Terminal,
  Brain,
  GraduationCap,
  ShieldCheck,
  MessageSquareText,
  BookOpen,
  Users,
  Linkedin,
  Github,
} from 'lucide-react';
import founderFallbackImage from '../assets/images/founder_nasir_iqbal_1790547737645.jpg';

interface AboutPageProps {
  onNavigate: (href: string) => void;
}

const WHAT_WE_DO = [
  {
    icon: Globe,
    title: 'Web Development',
    description: 'Fast, responsive websites and web apps.',
  },
  {
    icon: Terminal,
    title: 'Python and Backend Development',
    description: 'APIs, automation, and custom tools.',
  },
  {
    icon: Brain,
    title: 'AI / Machine Learning',
    description: 'Data analysis, prediction models, and AI integrations.',
  },
  {
    icon: GraduationCap,
    title: 'Internship Programs',
    description: 'Remote, project-based internships with verified certificates.',
  },
];

const CORE_VALUES = [
  {
    icon: ShieldCheck,
    title: 'Quality',
    description: 'Clean, maintainable code.',
  },
  {
    icon: MessageSquareText,
    title: 'Honesty',
    description: 'Clear communication, no false promises.',
  },
  {
    icon: BookOpen,
    title: 'Learning',
    description: 'Every project is a chance to grow.',
  },
  {
    icon: Users,
    title: 'Community',
    description: 'We grow by helping others.',
  },
];

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [imageError, setImageError] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string>('/founder.jpg');

  const handleImageError = () => {
    if (currentPhoto === '/founder.jpg') {
      setCurrentPhoto(founderFallbackImage);
    } else {
      setImageError(true);
    }
  };

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 md:space-y-20">
        {/* Page Header */}
        <header className="max-w-[720px] space-y-5">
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
                About
              </li>
            </ol>
          </nav>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance leading-[1.12]">
            About CoreSudo Labs
          </h1>
          <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            CoreSudo Labs is a software development company and learning lab building modern web applications, backend systems, and AI-powered tools. We combine real client work with hands-on mentorship so that talented students can grow into professional developers.
          </p>
        </header>

        {/* Story & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10">
          <section className="md:col-span-7 bg-[#EFEBE3] rounded-3xl p-8 sm:p-10 border border-[#DDD8CC] space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
              Our Story
            </h2>
            <p className="text-base text-[#4A4A4A] leading-relaxed max-w-[720px]">
              CoreSudo Labs was started by Nasir Iqbal, a Software Engineering student focused on Python and backend development. After building real projects and gaining internship experience, he saw a gap: many students learn theory but never get to work on real projects. CoreSudo Labs was created to close that gap, delivering quality software for clients while giving students practical experience.
            </p>
          </section>

          <section className="md:col-span-5 bg-[#0F4C4C] rounded-3xl p-8 sm:p-10 text-[#F7F5F0] flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold !text-[#F7F5F0] font-display">
                Our Mission
              </h2>
              <p className="text-base text-[#F7F5F0]/90 leading-relaxed">
                To build reliable software and to help students become job-ready through real projects, mentorship, and verified certificates.
              </p>
            </div>
            <div className="pt-4 border-t border-[#F7F5F0]/20 text-xs font-medium text-[#7A9A8B]">
              Client Engineering · Student Mentorship
            </div>
          </section>
        </div>

        {/* What We Do */}
        <section className="space-y-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            What We Do
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {WHAT_WE_DO.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#EFEBE3] rounded-2xl p-6 sm:p-7 border border-[#DDD8CC] flex items-start gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C] shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#4A4A4A] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Our Values */}
        <section className="space-y-8 pt-6 border-t border-[#DDD8CC]">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            Our Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="space-y-2.5">
                  <div className="w-10 h-10 rounded-lg bg-[#EFEBE3] border border-[#DDD8CC] flex items-center justify-center text-[#0F4C4C]">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                    {value.title}
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Meet the Founder */}
        <section className="bg-[#EFEBE3] rounded-3xl p-8 sm:p-10 md:p-12 border border-[#DDD8CC]">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display mb-8">
            Meet the Founder
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-4 flex justify-center md:justify-start">
              <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-[#0F4C4C] shadow-sm bg-[#F7F5F0]">
                {!imageError ? (
                  <img
                    src={currentPhoto}
                    alt="Nasir Iqbal, Founder of CoreSudo Labs"
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-[#E5DFD4] text-[#0F4C4C]">
                    <span className="text-4xl font-bold font-display">NI</span>
                    <span className="text-xs mt-1 text-[#4A4A4A]">Nasir Iqbal</span>
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-8 space-y-4">
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
                  Nasir Iqbal
                </h3>
                <p className="text-sm font-semibold text-[#0F4C4C] mt-1">Founder</p>
              </div>
              <p className="text-base text-[#4A4A4A] leading-relaxed max-w-[720px]">
                Software Engineering student, Python and backend developer, and builder of web apps, ML projects, and desktop tools.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <a
                  href="/founder"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/founder');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
                >
                  <span>View Founder Profile</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#7A9A8B]" aria-hidden="true" />
                </a>
                <a
                  href="https://www.linkedin.com/in/nasir-iqbal-se/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5 text-[#0F4C4C]" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://github.com/nasirbhatti14"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                >
                  <Github className="w-3.5 h-3.5 text-[#0F4C4C]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://nasir-iqbal.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-[#0F4C4C]" aria-hidden="true" />
                  <span>Portfolio</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTAs */}
        <section className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <a
            href="/#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/#contact');
            }}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors shadow-xs"
          >
            <span>Work With Us</span>
            <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
          </a>
          <a
            href="/internships"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/internships');
            }}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
          >
            <span>Explore Internships</span>
            <ArrowRight className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
          </a>
        </section>
      </div>
    </div>
  );
};
