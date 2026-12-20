import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { ServicesPage } from './components/ServicesPage';
import { ContactPage } from './components/ContactPage';
import { Projects } from './components/Projects';
import { InternshipsTeaser } from './components/InternshipsTeaser';
import { InternshipsPage } from './components/InternshipsPage';
import { InternshipTrackPage } from './components/InternshipTrackPage';
import { FounderPage } from './components/FounderPage';
import { CertificateVerifyPage } from './components/CertificateVerifyPage';
import { NotFoundPage } from './components/NotFoundPage';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AboutPage } from './components/AboutPage';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage';
import { TermsPage } from './components/TermsPage';
import { BlogListPage } from './components/BlogListPage';
import { BlogPostPage } from './components/BlogPostPage';
import { AdminPanel } from './components/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MessageSquare } from 'lucide-react';
import { applyPageSeo, getSeoForPath } from './lib/seo';

function normalizePath(rawPath: string): string {
  const cleaned = rawPath.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

function isAdminLocation(overridePath?: string): boolean {
  if (overridePath !== undefined) {
    return normalizePath(overridePath) === '/admin';
  }
  if (typeof window === 'undefined') return false;
  return normalizePath(window.location.pathname) === '/admin' || window.location.hash === '#admin';
}

export interface AppProps {
  initialPath?: string;
}

export default function App({ initialPath }: AppProps = {}) {
  const [activeSection, setActiveSection] = useState('home');
  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (initialPath !== undefined) return normalizePath(initialPath);
    return typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/';
  });
  const [showAdmin, setShowAdmin] = useState<boolean>(() => isAdminLocation(initialPath));

  const scrollToSection = useCallback((sectionId: string) => {
    const attemptScroll = (tries = 0) => {
      const el = document.getElementById(sectionId);
      if (el) {
        const top = el.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({
          top: Math.max(0, top),
          behavior: 'smooth',
        });
      } else if (tries < 6) {
        setTimeout(() => attemptScroll(tries + 1), 60);
      }
    };
    attemptScroll();
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (href === '/admin' || href === '#admin') {
        window.history.pushState(null, '', '/admin');
        setCurrentPath('/admin');
        setShowAdmin(true);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (href.startsWith('/#')) {
        const sectionId = href.slice(2);
        const targetPath = '/';
        if (currentPath !== targetPath || showAdmin) {
          window.history.pushState(null, '', `/#${sectionId}`);
          setShowAdmin(false);
          setCurrentPath(targetPath);
          setTimeout(() => scrollToSection(sectionId), 40);
        } else {
          window.history.replaceState(null, '', `/#${sectionId}`);
          scrollToSection(sectionId);
        }
        return;
      }

      const nextPath = normalizePath(href);
      window.history.pushState(null, '', nextPath);
      setShowAdmin(false);
      setCurrentPath(nextPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [currentPath, showAdmin, scrollToSection]
  );

  // Sync browser back/forward navigation
  useEffect(() => {
    const syncRoute = () => {
      setShowAdmin(isAdminLocation());
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  // Scroll to initial hash on home page load
  useEffect(() => {
    if (!showAdmin && currentPath === '/' && window.location.hash && window.location.hash !== '#admin') {
      const id = window.location.hash.slice(1);
      setTimeout(() => scrollToSection(id), 80);
    }
  }, [currentPath, showAdmin, scrollToSection]);

  // Update SEO tags and JSON-LD schema per route
  useEffect(() => {
    if (showAdmin) {
      document.title = 'Admin Portal | CoreSudo Labs';
      return;
    }

    applyPageSeo(getSeoForPath(currentPath));
  }, [currentPath, showAdmin]);

  // Scroll-spy on home page sections
  useEffect(() => {
    if (showAdmin || currentPath !== '/') return;
    const handleScroll = () => {
      const sections = ['home', 'services', 'projects', 'internships', 'about', 'contact'];
      const scrollPosition = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [showAdmin, currentPath]);

  const openAdmin = () => navigate('/admin');
  const closeAdmin = () => navigate('/');

  const phoneRaw = '923059555630';
  const whatsappUrl = `https://wa.me/${phoneRaw}?text=${encodeURIComponent(
    'Hello CoreSudo Labs! I would like to inquire about software development services.'
  )}`;

  if (showAdmin) {
    return (
      <ErrorBoundary>
        <AdminPanel onBackToSite={closeAdmin} />
      </ErrorBoundary>
    );
  }

  const renderMainContent = () => {
    if (currentPath === '/') {
      return (
        <>
          <Hero />
          <Services onNavigate={navigate} />
          <Projects />
          <InternshipsTeaser onNavigate={navigate} />
          <About onNavigate={navigate} />
          <Contact />
        </>
      );
    }
    if (currentPath === '/services') {
      return <ServicesPage onNavigate={navigate} />;
    }
    if (currentPath === '/contact') {
      return <ContactPage onNavigate={navigate} />;
    }
    if (currentPath === '/about') {
      return <AboutPage onNavigate={navigate} />;
    }
    if (currentPath === '/founder') {
      return <FounderPage onNavigate={navigate} />;
    }
    if (currentPath === '/internships') {
      return <InternshipsPage onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/internships/')) {
      const slug = currentPath.slice('/internships/'.length);
      return <InternshipTrackPage slug={slug} onNavigate={navigate} />;
    }
    if (currentPath === '/certificate-verify') {
      return <CertificateVerifyPage onNavigate={navigate} />;
    }
    if (currentPath === '/privacy-policy') {
      return <PrivacyPolicyPage onNavigate={navigate} />;
    }
    if (currentPath === '/terms') {
      return <TermsPage onNavigate={navigate} />;
    }
    if (currentPath === '/blog') {
      return <BlogListPage onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/blog/')) {
      const slug = currentPath.slice('/blog/'.length);
      return <BlogPostPage slug={slug} onNavigate={navigate} />;
    }

    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F7F5F0] text-[#4A4A4A] flex flex-col font-sans selection:bg-[#0F4C4C] selection:text-[#F7F5F0]">
        <Navbar
          activeSection={activeSection}
          currentPath={currentPath}
          onNavigate={navigate}
        />

        <main className="flex-1">{renderMainContent()}</main>

        <Footer onOpenAdmin={openAdmin} onNavigate={navigate} />

        {/* Persistent Floating WhatsApp Speed Dial */}
        <aside aria-label="Direct WhatsApp Contact">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 group focus-visible:outline-2 focus-visible:outline-[#0F4C4C]"
            aria-label="Direct Chat on WhatsApp with CoreSudo Labs"
          >
            <MessageSquare className="w-5 h-5 fill-current" aria-hidden="true" />
            <span className="hidden sm:inline font-semibold text-xs tracking-wide">
              Chat on WhatsApp
            </span>
          </a>
        </aside>
      </div>
    </ErrorBoundary>
  );
}
