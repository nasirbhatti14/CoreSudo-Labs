import React from 'react';
import { ArrowUp, List, Mail, Globe, MapPin } from 'lucide-react';

interface PrivacyPolicyPageProps {
  onNavigate: (href: string) => void;
}

const TOC_ITEMS = [
  { id: 'introduction', label: '1. Introduction' },
  { id: 'information-we-collect', label: '2. Information We Collect' },
  { id: 'how-we-use-information', label: '3. How We Use Your Information' },
  { id: 'legal-basis', label: '4. Legal Basis for Processing' },
  { id: 'cookies', label: '5. Cookies and Similar Technologies' },
  { id: 'advertising-adsense', label: '6. Advertising and Google AdSense' },
  { id: 'sharing-of-information', label: '7. Sharing of Information' },
  { id: 'third-party-links', label: '8. Third-Party Links and Services' },
  { id: 'international-transfers', label: '9. International Data Transfers' },
  { id: 'data-retention', label: '10. Data Retention' },
  { id: 'data-security', label: '11. Data Security' },
  { id: 'your-rights', label: '12. Your Rights and Choices' },
  { id: 'childrens-privacy', label: '13. Children’s Privacy' },
  { id: 'changes-to-policy', label: '14. Changes to This Policy' },
  { id: 'contact-us', label: '15. Contact Us' },
];

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onNavigate }) => {
  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      const top = target.getBoundingClientRect().top + window.pageYOffset - 96;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: 'smooth',
      });
      window.history.replaceState(null, '', `/privacy-policy#${id}`);
    }
  };

  const scrollToTop = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
    window.history.replaceState(null, '', '/privacy-policy');
  };

  return (
    <div id="privacy-top" className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <article className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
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
                Privacy Policy
              </li>
            </ol>
          </nav>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display">
            Privacy Policy
          </h1>
          <p className="text-sm text-[#4A4A4A]">
            <span className="font-semibold text-[#1C1C1C]">Effective date:</span> December 19, 2026
            <span aria-hidden="true" className="mx-2 text-[#7A9A8B]">|</span>
            <span className="font-semibold text-[#1C1C1C]">Last updated:</span> December 19, 2026
          </p>
        </header>

        {/* Table of Contents */}
        <nav
          aria-label="Table of Contents"
          className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-6 sm:p-7 space-y-3.5"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[#1C1C1C] font-display">
            <List className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
            <span>Table of Contents</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-[#4A4A4A]">
            {TOC_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(e) => handleAnchorClick(e, item.id)}
                  className="hover:text-[#0F4C4C] hover:underline underline-offset-2 transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Policy Sections */}
        <div className="space-y-10 text-[1rem] text-[#4A4A4A] leading-[1.78]">
          {/* 1 */}
          <section id="introduction" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              1. Introduction
            </h2>
            <p>
              CoreSudo Labs (&quot;CoreSudo Labs&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates the website{' '}
              <a
                href="https://coresudolabs.dev"
                className="text-[#0F4C4C] font-medium hover:underline"
              >
                https://coresudolabs.dev
              </a>{' '}
              (the &quot;Website&quot;). We are a software development company and learning lab based in Pakistan, offering web development, Python and backend development, AI/ML solutions, and remote internship programs.
            </p>
            <p>
              This Privacy Policy explains what personal information we collect, how we use and protect it, and the choices you have. By using the Website, you agree to the practices described here. If you do not agree, please do not use the Website.
            </p>
          </section>

          {/* 2 */}
          <section id="information-we-collect" className="scroll-mt-24 space-y-4">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              2. Information We Collect
            </h2>
            <p>We collect information in three ways.</p>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                Information you provide to us:
              </h3>
              <ul className="space-y-2 pl-1">
                <li className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                  <span>
                    <strong className="text-[#1C1C1C]">Contact form:</strong> your name, email address, phone or WhatsApp number, and the message you write.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                  <span>
                    <strong className="text-[#1C1C1C]">Internship application form:</strong> your full name, email, phone or WhatsApp number, university or institution, selected internship track, and any message or links you submit.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                  <span>Emails and messages you send us directly.</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                Information collected automatically:
              </h3>
              <ul className="space-y-2 pl-1">
                <li className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                  <span>Device and browser information (browser type and version, operating system, screen size).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                  <span>Usage data (pages visited, time spent, referring website, and approximate location based on IP address).</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                  <span>
                    Cookie and similar technology data (see{' '}
                    <a
                      href="#cookies"
                      onClick={(e) => handleAnchorClick(e, 'cookies')}
                      className="text-[#0F4C4C] font-medium underline underline-offset-2"
                    >
                      Section 5
                    </a>
                    ).
                  </span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#1C1C1C] font-display">
                Information from certificates:
              </h3>
              <ul className="space-y-2 pl-1">
                <li className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                  <span>
                    If you complete an internship, your name, internship track, completion date, and unique certificate ID may be shown on our public certificate verification page so that employers and institutions can confirm authenticity.
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* 3 */}
          <section id="how-we-use-information" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              3. How We Use Your Information
            </h2>
            <p>We use your information to:</p>
            <ul className="space-y-2 pl-1">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Respond to your enquiries and provide support.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Review and process internship applications and communicate about selection and schedules.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Issue, record, and verify internship certificates.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Deliver and improve our services, content, and Website performance.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Understand how visitors use the Website through analytics.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  Display advertising, where applicable (see{' '}
                  <a
                    href="#advertising-adsense"
                    onClick={(e) => handleAnchorClick(e, 'advertising-adsense')}
                    className="text-[#0F4C4C] font-medium underline underline-offset-2"
                  >
                    Section 6
                  </a>
                  ).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Protect the Website from fraud, spam, and abuse, and comply with legal obligations.</span>
              </li>
            </ul>
          </section>

          {/* 4 */}
          <section id="legal-basis" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              4. Legal Basis for Processing
            </h2>
            <p>
              Where data protection laws require a legal basis, we rely on: your consent (for example, when you submit a form or accept cookies), our legitimate interests (such as improving and securing the Website), performance of a request you made (such as processing an internship application), and compliance with legal obligations.
            </p>
          </section>

          {/* 5 */}
          <section id="cookies" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              5. Cookies and Similar Technologies
            </h2>
            <p>
              Cookies are small text files stored on your device. We use them to keep the Website working, remember your preferences, measure traffic, and support advertising. Types of cookies we may use:
            </p>
            <ul className="space-y-2 pl-1">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  <strong className="text-[#1C1C1C]">Essential cookies:</strong> required for core functionality and security.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  <strong className="text-[#1C1C1C]">Analytics cookies:</strong> help us understand visitor behavior (for example through Google Analytics).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  <strong className="text-[#1C1C1C]">Advertising cookies:</strong> used by third-party advertising partners to show relevant ads.
                </span>
              </li>
            </ul>
            <p>
              You can block or delete cookies in your browser settings. Disabling some cookies may affect how the Website works.
            </p>
          </section>

          {/* 6 */}
          <section id="advertising-adsense" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              6. Advertising and Google AdSense
            </h2>
            <p>
              We may display ads on the Website through Google AdSense and similar partners. Please note:
            </p>
            <ul className="space-y-2 pl-1">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s previous visits to this Website and other websites.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visit to this Website and/or other sites on the internet.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  You may opt out of personalized advertising by visiting{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0F4C4C] font-semibold underline underline-offset-2 hover:text-[#0A3737]"
                  >
                    Google Ads Settings
                  </a>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  You can also opt out of some third-party vendors&apos; use of cookies for personalized advertising by visiting{' '}
                  <a
                    href="https://www.aboutads.info"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0F4C4C] font-semibold underline underline-offset-2 hover:text-[#0A3737]"
                  >
                    www.aboutads.info
                  </a>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  To learn how Google uses data from sites that use its services, visit{' '}
                  <a
                    href="https://policies.google.com/technologies/partner-sites"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0F4C4C] font-semibold underline underline-offset-2 hover:text-[#0A3737] break-words"
                  >
                    policies.google.com/technologies/partner-sites
                  </a>
                  .
                </span>
              </li>
            </ul>
            <p>
              Where required by law, we will request your consent before using non-essential cookies, including advertising cookies.
            </p>
          </section>

          {/* 7 */}
          <section id="sharing-of-information" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              7. Sharing of Information
            </h2>
            <p>We do not sell your personal information. We may share information only with:</p>
            <ul className="space-y-2 pl-1">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Service providers who help us operate the Website (such as hosting, analytics, form handling, and email services), who may process data only on our instructions.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>
                  Advertising partners, as described in{' '}
                  <a
                    href="#advertising-adsense"
                    onClick={(e) => handleAnchorClick(e, 'advertising-adsense')}
                    className="text-[#0F4C4C] font-medium underline underline-offset-2"
                  >
                    Section 6
                  </a>
                  .
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Authorities or other parties when required by law, or to protect our rights, safety, and the security of the Website.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>A successor, in the event of a merger or transfer of our business, with notice to affected users where required.</span>
              </li>
            </ul>
          </section>

          {/* 8 */}
          <section id="third-party-links" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              8. Third-Party Links and Services
            </h2>
            <p>
              The Website may contain links to third-party websites (such as LinkedIn or GitHub). We do not control and are not responsible for their content or privacy practices. We encourage you to read their privacy policies.
            </p>
          </section>

          {/* 9 */}
          <section id="international-transfers" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              9. International Data Transfers
            </h2>
            <p>
              Our service providers may process data on servers located outside Pakistan. By using the Website, you understand that your information may be transferred to and processed in other countries, and we take reasonable steps to ensure it is handled securely.
            </p>
          </section>

          {/* 10 */}
          <section id="data-retention" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              10. Data Retention
            </h2>
            <p>
              We keep personal information only as long as needed for the purposes described in this policy. For example, contact messages are kept while we handle your enquiry, and internship and certificate records are kept so that certificates can be verified. When information is no longer needed, we delete or anonymize it.
            </p>
          </section>

          {/* 11 */}
          <section id="data-security" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              11. Data Security
            </h2>
            <p>
              We use reasonable technical and organizational measures to protect your information, including HTTPS encryption and access controls. However, no method of transmission or storage is completely secure, and we cannot guarantee absolute security.
            </p>
          </section>

          {/* 12 */}
          <section id="your-rights" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              12. Your Rights and Choices
            </h2>
            <p>Depending on where you live, you may have the right to:</p>
            <ul className="space-y-2 pl-1">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Access the personal information we hold about you.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Correct inaccurate information.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Request deletion of your information (certificate verification records may be retained where necessary).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Withdraw consent at any time, without affecting earlier processing.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#0F4C4C] mt-2.5 shrink-0" />
                <span>Object to or restrict certain processing.</span>
              </li>
            </ul>
            <p>
              To exercise these rights, email us at the address in{' '}
              <a
                href="#contact-us"
                onClick={(e) => handleAnchorClick(e, 'contact-us')}
                className="text-[#0F4C4C] font-medium underline underline-offset-2"
              >
                Section 15
              </a>
              . We may need to verify your identity before responding.
            </p>
          </section>

          {/* 13 */}
          <section id="childrens-privacy" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              13. Children&apos;s Privacy
            </h2>
            <p>
              The Website is not directed to children under 13, and we do not knowingly collect their personal information. Our internship programs are intended for students and graduates aged 18 and above. If you believe a child has provided us information, contact us and we will delete it.
            </p>
          </section>

          {/* 14 */}
          <section id="changes-to-policy" className="scroll-mt-24 space-y-3">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              14. Changes to This Policy
            </h2>
            <p>
              We may update this Privacy Policy from time to time. When we do, we will change the &quot;Last updated&quot; date at the top of this page. We encourage you to review it periodically. Continued use of the Website after changes means you accept the updated policy.
            </p>
          </section>

          {/* 15 */}
          <section id="contact-us" className="scroll-mt-24 space-y-4 pt-6 border-t border-[#DDD8CC]">
            <h2 className="text-2xl font-bold text-[#1C1C1C] font-display">
              15. Contact Us
            </h2>
            <p>If you have questions about this Privacy Policy or your data, contact us:</p>

            <div className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-2xl p-6 space-y-2.5 text-sm sm:text-base">
              <div className="font-bold text-[#1C1C1C] font-display text-lg">
                CoreSudo Labs
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#0F4C4C] shrink-0" aria-hidden="true" />
                <span>
                  Email:{' '}
                  <a
                    href="mailto:coresudolabs@gmail.com"
                    className="text-[#0F4C4C] font-semibold hover:underline"
                  >
                    coresudolabs@gmail.com
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[#0F4C4C] shrink-0" aria-hidden="true" />
                <span>
                  Website:{' '}
                  <a
                    href="https://coresudolabs.dev"
                    className="text-[#0F4C4C] font-semibold hover:underline"
                  >
                    https://coresudolabs.dev
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#0F4C4C] shrink-0" aria-hidden="true" />
                <span>Location: Pakistan</span>
              </div>
            </div>
          </section>
        </div>

        {/* Back to top */}
        <div className="pt-8 border-t border-[#DDD8CC]">
          <a
            href="#privacy-top"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4C4C] hover:text-[#0A3737] transition-colors"
          >
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
            <span>Back to top</span>
          </a>
        </div>
      </article>
    </div>
  );
};
