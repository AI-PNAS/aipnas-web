'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type AppRole =
  | 'caregiver'
  | 'health_professional'
  | 'facility_admin'
  | 'organization_admin'
  | 'super_admin'
  | 'ngo_officer'
  | 'researcher'
  | 'platform_auditor'
  | 'community_health_worker';

interface LauncherUser {
  role: AppRole;
  fullName: string;
}

interface LauncherItem {
  label: string;
  href: string;
  icon: 'dashboard' | 'children' | 'screen' | 'education';
}

function AppIcon({ icon }: { icon: LauncherItem['icon'] }) {
  const sharedProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'h-5 w-5',
    'aria-hidden': true as const,
  };

  if (icon === 'dashboard') {
    return <svg {...sharedProps}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>;
  }
  if (icon === 'children') {
    return <svg {...sharedProps}><circle cx="9" cy="8" r="3" /><path d="M3.5 19v-1.2A4.8 4.8 0 0 1 8.3 13h1.4a4.8 4.8 0 0 1 4.8 4.8V19M16 5.5a3 3 0 0 1 0 5.8M17 13.2a4.4 4.4 0 0 1 3.5 4.3V19" /></svg>;
  }
  if (icon === 'screen') {
    return <svg {...sharedProps}><circle cx="12" cy="12" r="8.5" /><path d="M12 8v8M8 12h8" /></svg>;
  }
  return <svg {...sharedProps}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 5.5v15M8 7h8M8 10h8M8 13h5" /></svg>;
}

interface HeaderProps {
  currentPage?: string;
}

export default function Header({ currentPage = 'home' }: HeaderProps) {
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const [isOpen, setIsOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isLauncherOpen, setIsLauncherOpen] = useState(false);
  const [signedInUser, setSignedInUser] = useState<LauncherUser | null>(null);
  const launcherRef = useRef<HTMLDivElement>(null);
  const desktopMoreRef = useRef<HTMLDivElement>(null);
  const mobileMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        setIsMoreOpen(false);
        setIsLauncherOpen(false);
      }
    };

    let active = true;
    void fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) return null;
        const session = await response.json();
        const role = session.user?.role;
        const roles: AppRole[] = [
          'caregiver',
          'health_professional',
          'facility_admin',
          'organization_admin',
          'super_admin',
          'ngo_officer',
          'researcher',
          'platform_auditor',
          'community_health_worker',
        ];
        return session.user && roles.includes(role)
          ? { role: role as AppRole, fullName: String(session.user.fullName || '') }
          : null;
      })
      .then((user) => {
        if (active) setSignedInUser(user);
      })
      .catch(() => {
        if (active) setSignedInUser(null);
      });

    document.addEventListener('keydown', closeOnEscape);
    return () => {
      active = false;
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  useEffect(() => {
    if (!isMoreOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node
        && !desktopMoreRef.current?.contains(event.target)
        && !mobileMoreRef.current?.contains(event.target)
      ) {
        setIsMoreOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isMoreOpen]);

  useEffect(() => {
    if (!isLauncherOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !launcherRef.current?.contains(event.target)) {
        setIsLauncherOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, [isLauncherOpen]);

  const navLinks = [
    { href: '/', label: language === 'en' ? 'Home' : 'መነሻ' },
    { href: '/about', label: language === 'en' ? 'About' : 'ስለ እኛ' },
    { href: '/services', label: language === 'en' ? 'Services' : 'አገልግሎቶች' },
    { href: '/contact', label: language === 'en' ? 'Contact' : 'አድራሻ' },
  ];
  const moreLinks = [
    { href: '/resources', label: language === 'en' ? 'Health Resources' : 'የጤና ግብዓቶች' },
    { href: '/family-nutrition-guide', label: language === 'en' ? 'Family Nutrition Guide' : 'የቤተሰብ አመጋገብ መመሪያ' },
    { href: '/child-growth-development', label: language === 'en' ? 'Child Growth & Development' : 'የልጅ እድገትና ዕድገት' },
    { href: '/malnutrition-awareness', label: language === 'en' ? 'Nutrition Awareness' : 'የአመጋገብ ግንዛቤ' },
    { href: '/our-team', label: language === 'en' ? 'Our Team' : 'ቡድናችን' },
    { href: '/partners', label: language === 'en' ? 'Partners' : 'አጋሮች' },
  ];

  const pageLinkStyles = (page: string) =>
    `border-b-2 pb-1 transition ${currentPage === page ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950'}`;

  const currentPageLabel: Record<string, string> = {
    dashboard: language === 'en' ? 'Dashboard' : 'ዳሽቦርድ',
    children: language === 'en' ? 'Children' : 'ልጆች',
    register: language === 'en' ? 'Screen a child' : 'ልጅ መመርመር',
    'ai-camera': language === 'en' ? 'AI Camera' : 'AI ካሜራ',
  };
  const launcherItems: LauncherItem[] = signedInUser ? [
    { label: language === 'en' ? 'Dashboard' : 'ዳሽቦርድ', href: '/dashboard', icon: 'dashboard' },
    ...(['caregiver', 'health_professional', 'community_health_worker', 'facility_admin', 'organization_admin'].includes(signedInUser.role)
      ? [{ label: signedInUser.role === 'caregiver' ? (language === 'en' ? 'My Children' : 'ልጆቼ') : (language === 'en' ? 'Children' : 'ልጆች'), href: '/children', icon: 'children' as const }]
      : []),
    ...(['caregiver', 'health_professional', 'community_health_worker'].includes(signedInUser.role)
      ? [{ label: signedInUser.role === 'caregiver' ? (language === 'en' ? 'Screen My Child' : 'ልጄን መመርመር') : (language === 'en' ? 'Screen a Child' : 'ልጅ መመርመር'), href: '/register', icon: 'screen' as const }]
      : []),
    ...(signedInUser.role === 'caregiver'
      ? [{ label: language === 'en' ? 'Health Education' : 'የጤና ትምህርት', href: '/resources', icon: 'education' as const }]
      : []),
  ] : [];

  const launcher = signedInUser && (
    <div className="relative" ref={launcherRef}>
      <button
        type="button"
        onClick={() => setIsLauncherOpen((open) => !open)}
        aria-label={language === 'en' ? 'Open applications' : 'መተግበሪያዎችን ክፈት'}
        aria-haspopup="menu"
        aria-expanded={isLauncherOpen}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          {[5, 12, 19].flatMap((x) => [5, 12, 19].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" />))}
        </svg>
      </button>
      {isLauncherOpen && (
        <div
          role="menu"
          aria-label={language === 'en' ? 'AI-PNAS applications' : 'የAI-PNAS መተግበሪያዎች'}
          className="app-launcher-panel absolute right-0 top-12 z-[60] w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl"
        >
          <p className="px-2 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            {language === 'en' ? 'AI-PNAS apps' : 'የAI-PNAS መተግበሪያዎች'}
          </p>
          <div className="grid grid-cols-3 gap-1">
            {launcherItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                onClick={() => setIsLauncherOpen(false)}
                className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl px-2 py-3 text-center text-xs font-semibold text-slate-700 transition hover:bg-teal-50 hover:text-teal-900 focus-visible:bg-teal-50"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-teal-800">
                  <AppIcon icon={item.icon} />
                </span>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo/ai-pnas-logo.png" alt="AI PNAS logo" width={1254} height={1254} priority className="h-[52px] w-auto md:h-[72px]" />
        </Link>
        {signedInUser && currentPageLabel[currentPage] && (
          <span className="hidden text-sm font-semibold text-slate-600 md:inline">{currentPageLabel[currentPage]}</span>
        )}

        {!signedInUser && <nav className="hidden items-center gap-4 text-sm font-semibold lg:flex xl:gap-5" aria-label="Primary navigation">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={pageLinkStyles(item.href.replace('/', '') || 'home')}
              aria-current={currentPage === (item.href.replace('/', '') || 'home') ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
          <div className="relative" ref={desktopMoreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen((open) => !open)}
              className="inline-flex items-center gap-1 border-b-2 border-transparent pb-1 text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
              aria-haspopup="menu"
              aria-expanded={isMoreOpen}
            >
              {language === 'en' ? 'More' : 'ተጨማሪ'} <span aria-hidden="true">⌄</span>
            </button>
            {isMoreOpen && (
              <div role="menu" className="absolute right-0 top-9 z-50 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                {moreLinks.map((item) => (
                  <Link key={item.href} href={item.href} role="menuitem" onClick={() => setIsMoreOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-slate-950">
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>}

        <div className="hidden items-center gap-3 lg:flex">
          <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${language === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('am')}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${language === 'am' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'}`}
            >
              አማ
            </button>
          </div>
          {signedInUser ? (
            <>
              {launcher}
              <Link href="/dashboard" className="flex max-w-36 items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50" aria-label="Signed-in profile and dashboard">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-900">
                  {signedInUser.fullName.slice(0, 1).toUpperCase() || 'U'}
                </span>
                <span className="truncate">{language === 'en' ? 'Signed in' : 'ገብተዋል'}</span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
                {language === 'en' ? 'Login' : 'ግባ'}
              </Link>
              <Link href="/login?mode=register" className="rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
                {language === 'en' ? 'Create Account' : 'መለያ ፍጠር'}
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <button
            type="button"
            onClick={() => setLanguage((current) => current === 'en' ? 'am' : 'en')}
            aria-label={language === 'en' ? 'Switch language to Amharic' : 'Switch language to English'}
            className="rounded-full px-2 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            {language === 'en' ? 'EN' : 'አማ'}
          </button>
          {launcher}
          <button
            type="button"
            onClick={() => setIsOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-lg text-slate-700"
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
          >
            {isOpen ? '×' : '☰'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {!signedInUser && navLinks.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)} className="text-sm font-medium text-slate-700">
                {item.label}
              </Link>
            ))}
            {!signedInUser && (
              <div ref={mobileMoreRef}>
                <button type="button" onClick={() => setIsMoreOpen((open) => !open)} aria-expanded={isMoreOpen} className="flex w-full items-center justify-between text-left text-sm font-medium text-slate-700">
                  {language === 'en' ? 'More' : 'ተጨማሪ'} <span aria-hidden="true">{isMoreOpen ? '⌃' : '⌄'}</span>
                </button>
                {isMoreOpen && (
                  <div className="mt-2 grid gap-2 border-l-2 border-teal-100 pl-3">
                    {moreLinks.map((item) => (
                      <Link key={item.href} href={item.href} onClick={() => { setIsOpen(false); setIsMoreOpen(false); }} className="text-sm text-slate-600 hover:text-teal-800">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="mt-2 flex gap-2">
              {signedInUser ? (
                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="flex-1 rounded-full bg-teal-800 px-4 py-2 text-center text-sm font-semibold text-white">
                  {language === 'en' ? 'Signed in · Dashboard' : 'ገብተዋል · ዳሽቦርድ'}
                </Link>
              ) : (
                <>
                  <Link href="/login" onClick={() => setIsOpen(false)} className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-center text-sm font-semibold text-slate-700">
                    {language === 'en' ? 'Login' : 'ግባ'}
                  </Link>
                  <Link href="/login?mode=register" onClick={() => setIsOpen(false)} className="flex-1 rounded-full bg-blue-700 px-4 py-2 text-center text-sm font-semibold text-white">
                    {language === 'en' ? 'Create Account' : 'መለያ ፍጠር'}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
