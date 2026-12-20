import React, { useState } from 'react';
import {
  Linkedin,
  Github,
  Mail,
  ArrowRight,
  GraduationCap,
  Code2,
  FolderGit2,
  ExternalLink,
  Globe,
} from 'lucide-react';
import founderFallbackImage from '../assets/images/founder_nasir_iqbal_1790547737645.jpg';

interface FounderPageProps {
  onNavigate: (href: string) => void;
}

const SKILLS = [
  'Python',
  'Backend Development',
  'FastAPI & Django',
  'RESTful APIs',
  'Machine Learning',
  'pandas & NumPy',
  'SQLite & PostgreSQL',
  'Web Development (React)',
  'Desktop Tools',
  'Git & GitHub',
];

const SELECTED_PROJECTS = [
  {
    title: 'Protein Farm Management Platform',
    summary:
      'Commercial web platform built to track poultry farm operations, flock records, daily feed metrics, and reporting workflows cleanly.',
    stack: 'Web Development · Backend · Reporting',
    href: '/#projects',
  },
  {
    title: 'CoreSudo Labs Platform & Internships Portal',
    summary:
      'Company website, technical blog, remote internship tracks, CV submission pipeline, and private Firebase-backed admin portal.',
    stack: 'React · TypeScript · Firebase · SEO',
    href: '/internships',
  },
  {
    title: 'Applied ML & Desktop Utilities',
    summary:
      'Hands-on machine learning models, data analysis notebooks, automation scripts, and Python desktop utilities shared on GitHub.',
    stack: 'Python · scikit-learn · Automation',
    href: 'https://github.com/nasirbhatti14',
    external: true,
  },
];

export const FounderPage: React.FC<FounderPageProps> = ({ onNavigate }) => {
  const [imageError, setImageError] = useState(false);
  const [currentPhoto, setCurrentPhoto] = useState('/founder.jpg');

  const handleImageError = () => {
    if (currentPhoto === '/founder.jpg') {
      setCurrentPhoto(founderFallbackImage);
    } else {
      setImageError(true);
    }
  };

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header & Bio */}
        <header className="space-y-6 pb-10 border-b border-[#DDD8CC]">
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
                Founder
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
            <div className="md:col-span-4 flex justify-center md:justify-start">
              <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border-4 border-[#0F4C4C] shadow-md bg-[#EFEBE3]">
                {!imageError ? (
                  <img
                    src={currentPhoto}
                    alt="Nasir Iqbal, Founder of CoreSudo Labs, Python and backend developer"
                    referrerPolicy="no-referrer"
                    onError={handleImageError}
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
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display leading-[1.12]">
                Nasir Iqbal - Founder of CoreSudo Labs
              </h1>
              <div className="inline-flex items-center gap-2 text-sm font-medium text-[#0F4C4C]">
                <GraduationCap className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                <span>The Islamia University of Bahawalpur</span>
              </div>
              <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
                Software Engineering student at The Islamia University of Bahawalpur, Python and backend developer, builder of web apps, ML projects, and desktop tools, and founder of CoreSudo Labs.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="https://www.linkedin.com/in/nasir-iqbal-se/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://github.com/nasirbhatti14"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                >
                  <Github className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://nasir-iqbal.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                >
                  <Globe className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
                  <span>Portfolio</span>
                </a>
                <a
                  href="/#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/#contact');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
                  <span>Contact</span>
                </a>
              </div>
            </div>
          </div>
        </header>

        {/* Background */}
        <section className="space-y-4 max-w-[720px]">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            About Nasir Iqbal
          </h2>
          <p className="text-base text-[#4A4A4A] leading-[1.78]">
            Focused on clean backend architecture, practical automation, and applied machine learning, Nasir started CoreSudo Labs after seeing how many talented students study theory without ever shipping real software. Through CoreSudo Labs, he leads client web and backend development while mentoring students across remote, project-based internship tracks.
          </p>
        </section>

        {/* Core Skills */}
        <section className="bg-[#EFEBE3] rounded-3xl p-7 sm:p-9 border border-[#DDD8CC] space-y-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
            <Code2 className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
            <span>Technical Focus</span>
          </div>
          <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
            Skills &amp; Technologies
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm sm:text-base text-[#4A4A4A]">
            {SKILLS.map((skill) => (
              <li key={skill} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] shrink-0" />
                <span>{skill}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Selected Projects */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
            <FolderGit2 className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
            <span>Selected Work</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1C1C] font-display">
            Projects Built
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SELECTED_PROJECTS.map((project) => (
              <article
                key={project.title}
                className="bg-[#EFEBE3] rounded-2xl p-6 border border-[#DDD8CC] flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <h3 className="text-lg font-bold text-[#1C1C1C] font-display leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[#4A4A4A] leading-relaxed">
                    {project.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#DDD8CC] space-y-2">
                  <p className="text-xs text-[#7A9A8B] font-medium">{project.stack}</p>
                  {project.external ? (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C4C] hover:underline"
                    >
                      <span>View on GitHub</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <a
                      href={project.href}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(project.href);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C4C] hover:underline"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Cross-Links */}
        <section className="pt-6 border-t border-[#DDD8CC] flex flex-wrap items-center gap-4">
          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/about');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
          >
            <span>About CoreSudo Labs</span>
            <ArrowRight className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
          </a>
          <a
            href="/internships"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/internships');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
          >
            <span>Internship Programs</span>
          </a>
        </section>
      </div>
    </div>
  );
};
