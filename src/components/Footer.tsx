import React from 'react';
import { Linkedin, MessageSquare, Mail, Phone, ArrowUp, Lock } from 'lucide-react';
import { Logo } from './Logo';

interface FooterProps {
  onOpenAdmin?: () => void;
  onNavigate?: (href: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin, onNavigate }) => {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(href);
      return;
    }
    if (href.startsWith('/#')) {
      e.preventDefault();
      const element = document.querySelector(href.slice(1));
      if (element) {
        const top = element.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: 'smooth',
        });
      }
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  const phoneRaw = '923059555630';
  const whatsappUrl = `https://wa.me/${phoneRaw}?text=${encodeURIComponent(
    'Hello CoreSudo Labs! I would like to discuss a software development project.'
  )}`;
  const linkedInUrl = 'https://www.linkedin.com/company/coresudo-labs';

  return (
    <footer className="bg-[#EFEBE3] border-t border-[#DDD8CC] text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              className="inline-flex items-center gap-3 cursor-pointer group"
            >
              <Logo size={36} />
              <span className="text-xl font-bold tracking-tight text-[#1C1C1C] font-display">
                CoreSudo <span className="text-[#0F4C4C]">Labs</span>
              </span>
            </a>

            <p className="text-sm text-[#4A4A4A] max-w-md leading-relaxed">
              CoreSudo Labs is a software development company and learning lab building modern web applications, Python backend systems, AI/ML tools, and project-based internships.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href={linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CoreSudo Labs on LinkedIn"
                className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#4A4A4A] hover:text-[#0F4C4C] hover:border-[#0F4C4C] transition-colors"
              >
                <Linkedin className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="CoreSudo Labs on WhatsApp"
                className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#4A4A4A] hover:text-[#25D366] hover:border-[#25D366] transition-colors"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="mailto:coresudolabs@gmail.com"
                aria-label="Email CoreSudo Labs"
                className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#4A4A4A] hover:text-[#0F4C4C] hover:border-[#0F4C4C] transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </a>

              <a
                href="tel:923059555630"
                aria-label="Call CoreSudo Labs"
                className="w-9 h-9 rounded-lg bg-[#F7F5F0] border border-[#DDD8CC] flex items-center justify-center text-[#4A4A4A] hover:text-[#0F4C4C] hover:border-[#0F4C4C] transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
              Navigation
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => handleLinkClick(e, '/')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => handleLinkClick(e, '/#services')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Services
                </a>
              </li>
              <li>
                <a
                  href="/#projects"
                  onClick={(e) => handleLinkClick(e, '/#projects')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Projects
                </a>
              </li>
              <li>
                <a
                  href="/internships"
                  onClick={(e) => handleLinkClick(e, '/internships')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Internships
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLinkClick(e, '/about')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  About
                </a>
              </li>
              <li>
                <a
                  href="/founder"
                  onClick={(e) => handleLinkClick(e, '/founder')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Founder
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => handleLinkClick(e, '/blog')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Blog
                </a>
              </li>
              <li>
                <a
                  href="/#contact"
                  onClick={(e) => handleLinkClick(e, '/#contact')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Core Offerings Column */}
          <div className="md:col-span-3 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
              Core Offerings
            </h2>
            <ul className="space-y-2.5 text-sm text-[#4A4A4A]">
              <li>
                <a
                  href="/#services"
                  onClick={(e) => handleLinkClick(e, '/#services')}
                  className="hover:text-[#0F4C4C] transition-colors"
                >
                  Web Development
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => handleLinkClick(e, '/#services')}
                  className="hover:text-[#0F4C4C] transition-colors"
                >
                  Backend &amp; API Development
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => handleLinkClick(e, '/#services')}
                  className="hover:text-[#0F4C4C] transition-colors"
                >
                  AI &amp; Machine Learning (AI/ML)
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => handleLinkClick(e, '/#services')}
                  className="hover:text-[#0F4C4C] transition-colors"
                >
                  AI &amp; Automation Solutions
                </a>
              </li>
              <li>
                <a
                  href="/#services"
                  onClick={(e) => handleLinkClick(e, '/#services')}
                  className="hover:text-[#0F4C4C] transition-colors"
                >
                  Custom Software Development
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Resources Column */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#1C1C1C]">
              Legal
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/privacy-policy"
                  onClick={(e) => handleLinkClick(e, '/privacy-policy')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => handleLinkClick(e, '/terms')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Terms
                </a>
              </li>
              <li>
                <a
                  href="/certificate-verify"
                  onClick={(e) => handleLinkClick(e, '/certificate-verify')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Verify Certificate
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => handleLinkClick(e, '/blog')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Blog
                </a>
              </li>
              <li>
                <a
                  href="/#contact"
                  onClick={(e) => handleLinkClick(e, '/#contact')}
                  className="text-[#4A4A4A] hover:text-[#0F4C4C] transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-[#DDD8CC] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4A4A4A]">
          <div>&copy; {currentYear} CoreSudo Labs. All rights reserved.</div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <a
              href="/privacy-policy"
              onClick={(e) => handleLinkClick(e, '/privacy-policy')}
              className="hover:text-[#0F4C4C] transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms"
              onClick={(e) => handleLinkClick(e, '/terms')}
              className="hover:text-[#0F4C4C] transition-colors"
            >
              Terms
            </a>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-[#4A4A4A] hover:text-[#0F4C4C] font-medium transition-colors cursor-pointer"
                aria-label="Open CoreSudo Labs Admin Panel"
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-[#0F4C4C] hover:text-[#0A3737] font-semibold cursor-pointer"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
