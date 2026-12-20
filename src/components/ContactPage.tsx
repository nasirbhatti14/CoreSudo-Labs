import React from 'react';
import { Contact } from './Contact';

interface ContactPageProps {
  onNavigate: (href: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  return (
    <div className="pt-28 pb-8 md:pt-36 bg-[#F7F5F0] text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 mb-2">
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
              Contact
            </li>
          </ol>
        </nav>

        <div className="max-w-3xl space-y-3">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display text-balance leading-[1.12]">
            Contact CoreSudo Labs
          </h1>
          <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed">
            Have a project in mind or want a free quote? Reach out by form, email, or WhatsApp and we will respond promptly.
          </p>
        </div>
      </div>

      <Contact hideHeader />
    </div>
  );
};
