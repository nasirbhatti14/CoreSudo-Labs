import React from 'react';
import { Mail } from 'lucide-react';

interface TermsPageProps {
  onNavigate: (href: string) => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onNavigate }) => {
  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <article className="max-w-[720px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <header className="space-y-4 pb-8 border-b border-[#DDD8CC]">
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
                Terms &amp; Conditions
              </li>
            </ol>
          </nav>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-[#4A4A4A]">Last updated: December 19, 2026</p>
          <p className="text-base sm:text-lg text-[#4A4A4A] leading-relaxed pt-2">
            By using coresudolabs.dev you agree to these terms.
          </p>
        </header>

        <div className="space-y-8 text-base text-[#4A4A4A] leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Use of the Website
            </h2>
            <p>
              You agree to use this website lawfully and not to harm, copy, or misuse its content or services.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Services
            </h2>
            <p>
              CoreSudo Labs provides software development services and internship programs. Service details, timelines, and pricing are agreed separately with each client.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Internship Programs
            </h2>
            <p>
              Internships are remote and open to students and fresh graduates. Acceptance is based on selection. Programs are unpaid and educational. Completing an internship does not guarantee employment. A small certificate processing fee applies only after successful completion of the program. Certificates carry a unique ID and can be verified through our website. We may refuse or withdraw a certificate in cases of incomplete work, plagiarism, or misconduct.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Intellectual Property
            </h2>
            <p>
              All website content, logos, and materials belong to CoreSudo Labs unless stated otherwise. Interns retain ownership of their personal learning work, but work done on client projects belongs to the client or CoreSudo Labs as agreed.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Disclaimer
            </h2>
            <p>
              This website and its content are provided &quot;as is&quot;. Blog content is for educational purposes only.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Limitation of Liability
            </h2>
            <p>
              CoreSudo Labs is not liable for any indirect or consequential damages arising from use of this website.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              External Links
            </h2>
            <p>
              We are not responsible for the content of third-party websites linked from our site.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Changes and Governing Law
            </h2>
            <p>
              We may update these terms at any time. These terms are governed by the laws of Pakistan.
            </p>
          </section>

          <section className="space-y-3 pt-6 border-t border-[#DDD8CC]">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              Contact
            </h2>
            <p className="inline-flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
              <span>Email: </span>
              <a
                href="mailto:coresudolabs@gmail.com"
                className="text-[#0F4C4C] font-semibold hover:underline"
              >
                coresudolabs@gmail.com
              </a>
            </p>
          </section>
        </div>
      </article>
    </div>
  );
};
