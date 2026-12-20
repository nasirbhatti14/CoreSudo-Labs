import React, { useState } from 'react';
import { Award, Search, Mail, MessageSquare, Info, AlertCircle } from 'lucide-react';

interface CertificateVerifyPageProps {
  onNavigate: (href: string) => void;
}

export const CertificateVerifyPage: React.FC<CertificateVerifyPageProps> = ({
  onNavigate,
}) => {
  const [certId, setCertId] = useState('');
  const [error, setError] = useState('');
  const [checkedId, setCheckedId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = certId.trim().toUpperCase();
    if (!cleaned) {
      setError('Please enter a certificate ID.');
      setCheckedId(null);
      return;
    }
    if (!/^[A-Z0-9\-]{5,32}$/.test(cleaned)) {
      setError('Please enter a valid certificate ID (letters, numbers, or dashes only).');
      setCheckedId(null);
      return;
    }
    setError('');
    setCheckedId(cleaned);
  };

  return (
    <div className="pt-28 pb-24 md:pt-36 md:pb-32 bg-[#F7F5F0] text-left">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="space-y-4">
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
                Verify Certificate
              </li>
            </ol>
          </nav>

          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F4C4C]">
            <Award className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
            <span>Certificate Authenticity</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#1C1C1C] tracking-tight font-display">
            Verify a CoreSudo Labs Certificate
          </h1>

          <p className="text-base text-[#4A4A4A] leading-relaxed">
            Employers, universities, and interns can enter the unique certificate ID printed on a CoreSudo Labs internship completion certificate to request verification.
          </p>
        </header>

        <section className="bg-[#EFEBE3] border border-[#DDD8CC] rounded-3xl p-6 sm:p-8 space-y-6">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="certificate-id-input"
                className="block text-sm font-semibold text-[#1C1C1C] mb-2"
              >
                Certificate ID
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="certificate-id-input"
                  type="text"
                  value={certId}
                  onChange={(e) => setCertId(e.target.value)}
                  placeholder="e.g. CSL329JA76"
                  className="flex-1 px-4 py-3 rounded-xl bg-[#F7F5F0] border border-[#DDD8CC] focus:border-[#0F4C4C] text-[#1C1C1C] font-mono uppercase placeholder:normal-case placeholder:font-sans placeholder:text-[#4A4A4A]/50 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Search className="w-4 h-4 text-[#7A9A8B]" aria-hidden="true" />
                  <span>Check ID</span>
                </button>
              </div>
              {error && (
                <p className="mt-2 text-xs text-red-600 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}
            </div>
          </form>

          {checkedId && (
            <div className="bg-[#F7F5F0] border border-[#DDD8CC] rounded-2xl p-5 space-y-3">
              <div className="flex items-start gap-2.5 text-sm text-[#1C1C1C]">
                <Info className="w-4 h-4 text-[#0F4C4C] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  Automated public certificate lookup is being finalized. To confirm authenticity for ID{' '}
                  <strong className="font-mono text-[#0F4C4C]">{checkedId}</strong>, please send us a quick verification request below and our team will confirm it directly from our records.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`mailto:coresudolabs@gmail.com?subject=${encodeURIComponent(
                    `Certificate Verification Request: ${checkedId}`
                  )}&body=${encodeURIComponent(
                    `Hello CoreSudo Labs,\n\nPlease verify certificate ID: ${checkedId}\n\nThank you.`
                  )}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#7A9A8B]" aria-hidden="true" />
                  <span>Verify via Email</span>
                </a>
                <a
                  href={`https://wa.me/923059555630?text=${encodeURIComponent(
                    `Hello CoreSudo Labs! Please verify certificate ID: ${checkedId}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-[#25D366] hover:bg-[#20bd5a] transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>Verify on WhatsApp</span>
                </a>
              </div>
            </div>
          )}

          <p className="text-xs text-[#4A4A4A] leading-relaxed pt-2 border-t border-[#DDD8CC]">
            Only certificates issued by CoreSudo Labs after successful completion of an internship track carry a valid unique ID. Looking to join a track?{' '}
            <a
              href="/internships"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/internships');
              }}
              className="text-[#0F4C4C] font-semibold underline underline-offset-2"
            >
              View internship programs
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
};
