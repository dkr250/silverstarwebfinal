import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, EyeOff, Lock, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteData } from '../../context/SiteDataContext';
import { SilverstarLogo } from '../SilverstarLogo';
import { ARCHITECTURAL_EASE } from '../MotionPrimitives';

interface PublicLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

type DropdownKey = 'services' | 'projects' | null;

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  currentPath,
  onNavigate,
  children,
}) => {
  const {
    publicSite,
    isPreviewMode,
    setPreviewMode,
    publishChanges,
    isPublishing,
    lastPublishResult,
    cmsState,
    isAuthenticated,
  } = useSiteData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [scrolled, setScrolled] = useState(false);
  const [previewPublishError, setPreviewPublishError] = useState<string | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  const navItems: { label: string; path: string; dropdown?: DropdownKey }[] = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Expertise', path: '/services', dropdown: 'services' },
    { label: 'Projects', path: '/projects', dropdown: 'projects' },
  ];

  const publishedCustomNavPages = publicSite.pages.filter((p) => p.published && p.showInNav);
  const publishedServices = publicSite.services.filter((s) => s.published);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    onNavigate(path);
  };

  const handleMouseEnterDropdown = (key: DropdownKey) => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdown(key);
  };

  const handleMouseLeaveDropdown = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 150);
  };

  const isActive = (path: string) => {
    const basePath = currentPath.split('?')[0];
    if (path === '/') return basePath === '/';
    if (path === '/services' && basePath === '/expertise') return true;
    return basePath === path || basePath.startsWith(`${path}/`);
  };

  const projectDropdownLinks = [
    {
      label: 'All Developments',
      subtitle: 'Complete Kigali portfolio',
      path: '/projects',
    },
    {
      label: 'Ongoing',
      subtitle: 'Active site construction',
      path: '/projects?category=ongoing',
    },
    {
      label: 'Completed',
      subtitle: 'Delivered architectural landmarks',
      path: '/projects?category=completed',
    },
    {
      label: 'Real Estate',
      subtitle: 'Curated investment properties',
      path: '/projects?category=real-estate',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#13161C]">
      {isPreviewMode && (
        <div className="bg-[#13161C] text-white border-b border-[#8E97A6]/30 px-4 sm:px-8 py-2.5 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-medium text-[#D7DCE4]">Draft Preview Mode</span>
              <span className="text-[#9CA5B4]">
                Viewing unpublished dashboard edits before publishing live.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="px-3 py-1.5 rounded border border-white/20 text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Return to Dashboard
              </button>
              {cmsState.hasUnpublishedChanges && (
                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={async () => {
                    setPreviewPublishError(null);
                    const result = await publishChanges();
                    if (!result.ok) {
                      setPreviewPublishError(result.message);
                    }
                  }}
                  className="px-3 py-1.5 rounded silver-metallic-btn font-semibold whitespace-nowrap disabled:opacity-60"
                >
                  {isPublishing ? 'Publishing…' : 'Publish Now'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setPreviewPublishError(null);
                  setPreviewMode(false);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 text-white hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Exit Preview
              </button>
            </div>
          </div>
          {(previewPublishError || (lastPublishResult && !lastPublishResult.ok)) && (
            <div className="rounded bg-red-950/70 border border-red-400/40 px-3 py-1.5 text-[11px] text-red-100">
              {previewPublishError || lastPublishResult?.message}
            </div>
          )}
        </div>
      )}

      {/* Glassmorphic Silver-Charcoal Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/92 backdrop-blur-xl border-b border-[#DCE0E7] shadow-[0_8px_30px_rgba(19,22,28,0.06)]'
            : 'bg-white/85 backdrop-blur-md border-b border-[#E5E8EE]'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-20 sm:h-[88px] lg:h-[96px] flex items-center justify-between gap-4 xl:gap-8">
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E6775] rounded transition-opacity hover:opacity-90 shrink-0"
            aria-label={`${publicSite.company.name} Home`}
          >
            <SilverstarLogo
              logoUrl={publicSite.company.logoUrl}
              companyName={publicSite.company.name}
              size="header"
            />
          </button>

          {/* Desktop Navigation with Smooth Dropdowns & Animated Active Indicator */}
          <nav
            ref={navRef}
            className="hidden lg:flex items-center gap-5 xl:gap-8 text-sm font-medium text-[#4A5260]"
            aria-label="Primary Navigation"
          >
            {navItems.map((item) => {
              const active = isActive(item.path);
              const hasDropdown = Boolean(item.dropdown);
              const isOpen = hasDropdown && openDropdown === item.dropdown;

              return (
                <div
                  key={item.path}
                  className="relative"
                  onMouseEnter={() =>
                    item.dropdown ? handleMouseEnterDropdown(item.dropdown) : setOpenDropdown(null)
                  }
                  onMouseLeave={() => item.dropdown && handleMouseLeaveDropdown()}
                >
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className={`relative py-2 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E6775] ${
                        active
                          ? 'text-[#13161C] font-semibold'
                          : 'text-[#5E6775] hover:text-[#13161C]'
                      }`}
                    >
                      {item.label}
                      {active && (
                        <motion.span
                          layoutId="silverstar-nav-indicator"
                          transition={{ duration: 0.28, ease: ARCHITECTURAL_EASE }}
                          className="absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-[#5E6775] via-[#13161C] to-[#5E6775] rounded-full"
                        />
                      )}
                    </button>

                    {hasDropdown && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdown((prev) =>
                            prev === item.dropdown ? null : (item.dropdown ?? null),
                          )
                        }
                        aria-expanded={isOpen}
                        aria-label={`Toggle ${item.label} submenu`}
                        className="p-1 rounded text-[#7D8695] hover:text-[#13161C] transition-colors"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#13161C]' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  {/* Frosted Architectural Dropdown */}
                  <AnimatePresence>
                    {isOpen && item.dropdown === 'projects' && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
                        className="absolute left-0 top-full pt-2.5 z-50 w-72"
                      >
                        <div className="rounded-lg border border-[#DCE0E7] bg-white/95 backdrop-blur-xl shadow-[0_18px_40px_rgba(19,22,28,0.12)] p-2 space-y-0.5">
                          {projectDropdownLinks.map((sub) => (
                            <button
                              key={sub.path}
                              type="button"
                              onClick={() => handleNav(sub.path)}
                              className="w-full text-left px-3.5 py-2.5 rounded-md hover:bg-[#F4F5F8] transition-colors flex items-center justify-between group"
                            >
                              <div>
                                <div className="text-xs font-semibold text-[#13161C]">
                                  {sub.label}
                                </div>
                                <div className="text-[11px] text-[#5E6775] mt-0.5">
                                  {sub.subtitle}
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-[#8E97A6] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {isOpen && item.dropdown === 'services' && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18, ease: ARCHITECTURAL_EASE }}
                        className="absolute left-0 top-full pt-2.5 z-50 w-80"
                      >
                        <div className="rounded-lg border border-[#DCE0E7] bg-white/95 backdrop-blur-xl shadow-[0_18px_40px_rgba(19,22,28,0.12)] p-2 space-y-0.5">
                          <button
                            type="button"
                            onClick={() => handleNav('/services')}
                            className="w-full text-left px-3.5 py-2.5 rounded-md bg-[#F4F5F8] hover:bg-[#ECEEF2] transition-colors flex items-center justify-between group"
                          >
                            <span className="text-xs font-semibold text-[#13161C]">
                              All Expertise & Services
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#5E6775] group-hover:translate-x-0.5 transition-transform" />
                          </button>

                          <div className="my-1 border-t border-[#E5E8EE]" />

                          {publishedServices.map((srv) => (
                            <button
                              key={srv.id}
                              type="button"
                              onClick={() => handleNav('/services')}
                              className="w-full text-left px-3.5 py-2 rounded-md hover:bg-[#F4F5F8] transition-colors text-xs text-[#4A5260] hover:text-[#13161C] font-medium truncate"
                            >
                              {srv.title}
                            </button>
                          ))}

                          {publishedCustomNavPages.length > 0 && (
                            <>
                              <div className="my-1 border-t border-[#E5E8EE]" />
                              {publishedCustomNavPages.map((pg) => (
                                <button
                                  key={pg.id}
                                  type="button"
                                  onClick={() => handleNav(`/page/${pg.slug}`)}
                                  className="w-full text-left px-3.5 py-2 rounded-md hover:bg-[#F4F5F8] transition-colors text-xs font-medium text-[#4A5260] hover:text-[#13161C] truncate"
                                >
                                  {pg.title}
                                </button>
                              ))}
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav(isAuthenticated ? '/admin' : '/admin/login')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border rounded transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E6775] ${
                currentPath.startsWith('/admin')
                  ? 'border-[#13161C] bg-[#13161C] text-white'
                  : 'text-[#4A5260] border-[#DCE0E7] bg-white/80 hover:border-[#8E97A6] hover:text-[#13161C] hover:bg-[#F5F6F8]'
              }`}
            >
              <Lock
                className={`w-3.5 h-3.5 ${
                  currentPath.startsWith('/admin') ? 'text-[#D7DCE4]' : 'text-[#7D8695]'
                }`}
              />
              {isAuthenticated ? 'Admin Dashboard' : 'SPMS'}
            </button>

            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="group hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium charcoal-metallic-btn rounded whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5E6775]"
            >
              Contact Us
              <ArrowRight className="w-4 h-4 text-[#C8CFD9] transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2.5 rounded border border-[#DCE0E7] text-[#13161C] hover:bg-[#F4F5F8] transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Polished Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: ARCHITECTURAL_EASE }}
              className="lg:hidden border-t border-[#DCE0E7] bg-white/98 backdrop-blur-xl px-4 py-5 space-y-1.5 shadow-xl"
            >
              {navItems.map((item) => {
                if (item.dropdown === 'projects') {
                  return (
                    <div key={item.path} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => handleNav(item.path)}
                          className={`flex-1 text-left px-3 py-3 rounded text-sm font-medium min-h-[44px] ${
                            isActive(item.path)
                              ? 'bg-[#ECEEF2] text-[#13161C] font-semibold'
                              : 'text-[#4A5260] hover:bg-[#F4F5F8]'
                          }`}
                        >
                          {item.label}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMobileProjectsOpen((prev) => !prev)}
                          aria-label="Expand project categories"
                          className="p-3 text-[#5E6775] hover:text-[#13161C]"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              mobileProjectsOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>
                      {mobileProjectsOpen && (
                        <div className="pl-4 space-y-1 border-l border-[#DCE0E7] ml-3">
                          {projectDropdownLinks.map((sub) => (
                            <button
                              key={sub.path}
                              type="button"
                              onClick={() => handleNav(sub.path)}
                              className="block w-full text-left px-3 py-2.5 rounded text-xs font-medium text-[#5E6775] hover:text-[#13161C] hover:bg-[#F4F5F8]"
                            >
                              {sub.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNav(item.path)}
                    className={`block w-full text-left px-3 py-3 rounded text-sm font-medium min-h-[44px] ${
                      isActive(item.path)
                        ? 'bg-[#ECEEF2] text-[#13161C] font-semibold'
                        : 'text-[#4A5260] hover:bg-[#F4F5F8]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              {publishedCustomNavPages.map((pg) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => handleNav(`/page/${pg.slug}`)}
                  className="block w-full text-left px-3 py-3 rounded text-sm font-medium text-[#4A5260] hover:bg-[#F4F5F8] min-h-[44px]"
                >
                  {pg.title}
                </button>
              ))}

              <div className="pt-3 border-t border-[#E5E8EE] space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleNav('/contact')}
                  className="w-full py-3 px-4 rounded charcoal-metallic-btn text-sm font-medium min-h-[44px]"
                >
                  Contact Us
                </button>
                <button
                  type="button"
                  onClick={() => handleNav(isAuthenticated ? '/admin' : '/admin/login')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded border border-[#DCE0E7] text-[#4A5260] hover:border-[#8E97A6] hover:text-[#13161C] text-xs font-medium min-h-[44px]"
                >
                  <Lock className="w-3.5 h-3.5 text-[#7D8695]" />
                  {isAuthenticated ? 'Admin Dashboard' : 'SPMS'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">{children}</main>

      {/* Architectural Charcoal & Silver Footer */}
      <footer className="bg-architectural-dark text-white relative">
        <div className="h-[1px] w-full chrome-hairline" />
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <SilverstarLogo
                logoUrl={publicSite.company.logoUrl}
                companyName={publicSite.company.name}
                variant="light-text"
                size="footer"
                showText={false}
              />
              <p className="text-sm text-[#D7DCE4] font-medium tracking-wide">
                {publicSite.company.tagline}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-white">Navigation</h3>
              <ul className="space-y-2.5 text-sm text-[#9CA5B4]">
                {navItems.map((item) => (
                  <li key={item.path}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.path)}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
                {publicSite.pages
                  .filter((p) => p.published)
                  .map((pg) => (
                    <li key={pg.id}>
                      <button
                        type="button"
                        onClick={() => handleNav(`/page/${pg.slug}`)}
                        className="hover:text-white transition-colors"
                      >
                        {pg.title}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">Kigali Office</h3>
              <div className="space-y-1.5 text-sm text-[#9CA5B4]">
                <p>{publicSite.contact.streetAddress}</p>
                <p>
                  {publicSite.contact.districtCity}, {publicSite.contact.country}
                </p>
                <p className="pt-1 text-white tabular-nums">{publicSite.contact.phone}</p>
                <p className="text-[#D7DCE4]">{publicSite.contact.email}</p>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8E97A6]">
            <p>
              © {new Date().getFullYear()} {publicSite.company.name}. Kigali, Rwanda. All rights
              reserved.
            </p>
            <button
              type="button"
              onClick={() => handleNav(isAuthenticated ? '/admin' : '/admin/login')}
              className="inline-flex items-center gap-1.5 text-[#C8CFD9] hover:text-white transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              Administrator Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
