import React, { useState } from 'react';
import {
  Code2,
  Terminal,
  Linkedin,
  Github,
  Globe,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import founderFallbackImage from '../assets/images/founder_nasir_iqbal_1790547737645.jpg';

interface AboutProps {
  onNavigate?: (href: string) => void;
}

export const About: React.FC<AboutProps> = ({ onNavigate }) => {
  const [imageError, setImageError] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState<string>('/founder.jpg');

  const handleImageError = () => {
    if (currentPhoto === '/founder.jpg') {
      setCurrentPhoto(founderFallbackImage);
    } else {
      setImageError(true);
    }
  };

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!onNavigate) return;
    e.preventDefault();
    onNavigate(href);
  };

  return (
    <section id="about" className="py-24 md:py-32 bg-[#F7F5F0] border-t border-[#DDD8CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 md:mb-20 text-left">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#0F4C4C] uppercase mb-3">
            <span>About CoreSudo Labs</span>
            <span aria-hidden="true" className="text-[#7A9A8B]">
              ·
            </span>
            <span>Company &amp; Learning Lab</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance">
            Building reliable software while mentoring the next generation of developers.
          </h2>
        </div>

        <div className="space-y-12 lg:space-y-16">
          {/* Company Bio & Mission */}
          <div className="bg-[#EFEBE3] rounded-3xl p-8 sm:p-12 border border-[#DDD8CC]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-5 text-left">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F4C4C] uppercase tracking-wider">
                  <Terminal className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                  <span>Our Story</span>
                </div>

                <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
                  CoreSudo Labs is a software development company and learning lab building modern web applications, backend systems, and AI-powered tools. We combine real client work with hands-on mentorship so that talented students can grow into professional developers.
                </p>

                <p className="text-sm sm:text-base text-[#4A4A4A] leading-relaxed">
                  Started by Nasir Iqbal, a Software Engineering student focused on Python and backend development, CoreSudo Labs was created to close the gap between theory and real-world engineering—delivering quality software for clients while giving students practical experience.
                </p>

                <div className="pt-4 flex flex-wrap items-center gap-3">
                  <a
                    href="/about"
                    onClick={(e) => handleLink(e, '/about')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
                  >
                    <span>Read Our Full Story</span>
                    <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                  </a>
                  <a
                    href="/founder"
                    onClick={(e) => handleLink(e, '/founder')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                  >
                    <span>Meet the Founder</span>
                  </a>
                  <a
                    href="/internships"
                    onClick={(e) => handleLink(e, '/internships')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                  >
                    <span>View Internships</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-[#F7F5F0] rounded-2xl p-6 sm:p-8 border border-[#DDD8CC] space-y-5 text-left">
                  <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F4C4C]">
                    <ShieldCheck className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                    <span>Our Mission &amp; Values</span>
                  </div>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    To build reliable software and to help students become job-ready through real projects, mentorship, and verified certificates.
                  </p>
                  <ul className="space-y-2.5 pt-3 border-t border-[#DDD8CC] text-sm text-[#4A4A4A]">
                    <li>
                      <strong className="text-[#1C1C1C]">Quality:</strong> Clean, maintainable code.
                    </li>
                    <li>
                      <strong className="text-[#1C1C1C]">Honesty:</strong> Clear communication, no false promises.
                    </li>
                    <li>
                      <strong className="text-[#1C1C1C]">Learning:</strong> Every project is a chance to grow.
                    </li>
                    <li>
                      <strong className="text-[#1C1C1C]">Community:</strong> We grow by helping others.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Founder */}
          <div className="bg-[#EFEBE3] rounded-3xl p-8 sm:p-12 border border-[#DDD8CC]">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-center">
              <div className="md:col-span-4 flex flex-col items-center text-center">
                <div className="w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border-4 border-[#0F4C4C] shadow-md bg-[#F7F5F0]">
                  {!imageError ? (
                    <img
                      src={currentPhoto}
                      alt="Nasir Iqbal, Founder of CoreSudo Labs"
                      referrerPolicy="no-referrer"
                      onError={handleImageError}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#E5DFD4] text-[#0F4C4C]">
                      <span className="text-4xl font-bold font-display">NI</span>
                      <span className="text-xs mt-1 text-[#4A4A4A]">Nasir Iqbal</span>
                    </div>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#0F4C4C] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-[#7A9A8B]" />
                  <span>Founder</span>
                </div>
              </div>

              <div className="md:col-span-8 space-y-4 text-left">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0F4C4C] uppercase tracking-wider">
                  <Code2 className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                  <span>Meet the Founder</span>
                </div>

                <div>
                  <h3 className="text-3xl sm:text-4xl font-extrabold text-[#1C1C1C] font-display">
                    Nasir Iqbal
                  </h3>
                  <p className="text-sm font-medium text-[#7A9A8B] mt-1">
                    Founder · Python &amp; Backend Developer
                  </p>
                </div>

                <p className="text-base text-[#4A4A4A] leading-relaxed">
                  Software Engineering student, Python and backend developer, and builder of web apps, ML projects, and desktop tools.
                </p>

                <div className="pt-4 border-t border-[#DDD8CC] flex flex-wrap items-center gap-2.5">
                  <a
                    href="/founder"
                    onClick={(e) => handleLink(e, '/founder')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
                  >
                    <span>Full Profile</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#7A9A8B]" aria-hidden="true" />
                  </a>
                  <a
                    href="https://www.linkedin.com/in/nasir-iqbal-se/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#EFEBE3] border border-[#DDD8CC] transition-colors"
                    aria-label="Nasir Iqbal on LinkedIn"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-[#0F4C4C]" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href="https://nasir-iqbal.netlify.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#EFEBE3] border border-[#DDD8CC] transition-colors"
                    aria-label="Nasir Iqbal's Personal Portfolio Website"
                  >
                    <Globe className="w-3.5 h-3.5 text-[#0F4C4C]" aria-hidden="true" />
                    <span>Portfolio</span>
                  </a>
                  <a
                    href="https://github.com/nasirbhatti14"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1C1C1C] bg-[#F7F5F0] hover:bg-[#EFEBE3] border border-[#DDD8CC] transition-colors"
                    aria-label="Nasir Iqbal on GitHub"
                  >
                    <Github className="w-3.5 h-3.5 text-[#0F4C4C]" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
