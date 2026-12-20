import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface NotFoundPageProps {
  onNavigate: (href: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate }) => {
  return (
    <div className="pt-36 pb-28 md:pt-44 md:pb-36 bg-[#F7F5F0] text-center">
      <div className="max-w-lg mx-auto px-4 space-y-6">
        <div className="font-mono text-sm font-bold text-[#0F4C4C] tracking-wider">
          404 Error
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-[#1C1C1C] font-display">
          Page Not Found
        </h1>
        <p className="text-base text-[#4A4A4A] leading-relaxed">
          The page you are looking for does not exist or may have moved. You can head back home or explore our internship tracks and blog guides.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#F7F5F0] bg-[#0F4C4C] hover:bg-[#0A3737] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </a>
          <a
            href="/internships"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/internships');
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-[#1C1C1C] bg-[#EFEBE3] hover:bg-[#E5DFD4] border border-[#DDD8CC] transition-colors"
          >
            <span>Internships</span>
            <ArrowRight className="w-4 h-4 text-[#0F4C4C]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
};
