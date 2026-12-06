'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

interface HeaderProps {
  currentPage?: string;
}

export default function Header({ currentPage = 'home' }: HeaderProps) {
  const [language, setLanguage] = useState<'en' | 'am'>('en');
  const [isOpen, setIsOpen] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  const navLinks = [
    { href: '/', label: language === 'en' ? 'Home' : 'መነሻ' },
    { href: '/about', label: language === 'en' ? 'About' : 'ስለ እኛ' },
    { href: '/services', label: language === 'en' ? 'Services' : 'አገልግሎቶች' },
    { href: '/register', label: language === 'en' ? 'Nutrition Screening' : 'የአመጋገብ ግምገማ' },
    { href: '/ai-camera', label: language === 'en' ? 'AI Technology' : 'AI ቴክኖሎጂ' },
    { href: '/global-impact', label: language === 'en' ? 'Global Impact' : 'ዓለምአቀፍ ተፅዕኖ' },
    { href: '/contact', label: language === 'en' ? 'Contact' : 'አድራሻ' },
    { href: '/family-nutrition-guide', label: language === 'en' ? 'Family Nutrition Guide' : 'የቤተሰብ አመጋገብ መመሪያ' },
    { href: '/healthy-feeding-recipes', label: language === 'en' ? 'Healthy Feeding & Recipes' : 'ጤናማ መመገብና የምግብ አሰራር' },
    { href: '/child-growth-development', label: language === 'en' ? 'Child Growth & Development' : 'የልጅ እድገትና ዕድገት' },
    { href: '/malnutrition-awareness', label: language === 'en' ? 'Malnutrition Awareness' : 'የችግኝ በሽታ ግንዛቤ' },
    { href: '/resources', label: language === 'en' ? 'Health Resources' : 'የጤና ግብዓቶች' },
    { href: '/donate', label: language === 'en' ? 'Donate for Child Screening' : 'ለልጆች ግምገማ ይድጎሙ' },
    { href: '/our-team', label: language === 'en' ? 'Our Team' : 'ቡድን' },
    { href: '/partners', label: language === 'en' ? 'Partners' : 'አጋሮች' },
    { href: '/organizations/register', label: language === 'en' ? 'Register Organization' : 'ድርጅት ይመዝገቡ' },
  ];

  const pageLinkStyles = (page: string) =>
    `border-b-2 pb-1 transition ${currentPage === page ? 'border-blue-700 text-slate-950' : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-950'}`;

  const primaryLinks = navLinks.slice(0, 7);
  const moreLinks = navLinks.slice(7);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo/ai-pnas-logo.png" alt="AI PNAS logo" width={1254} height={1254} priority className="h-[52px] w-auto md:h-[72px]" />
        </Link>

        <nav className="hidden items-center gap-4 text-sm font-semibold lg:flex xl:gap-5" aria-label="Primary navigation">
          {primaryLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={pageLinkStyles(item.href.replace('/', '') || 'home')}
              aria-current={currentPage === (item.href.replace('/', '') || 'home') ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMoreOpen((value) => !value)}
              className="border-b-2 border-transparent pb-1 text-slate-600 transition hover:border-slate-300 hover:text-slate-950"
              aria-expanded={isMoreOpen}
            >
              {language === 'en' ? 'More ▾' : 'ተጨማሪ ▾'}
            </button>
            {isMoreOpen && (
              <div className="absolute right-0 top-9 z-50 w-52 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                {moreLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMoreOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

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
          <Link href="/login" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">
            {language === 'en' ? 'Login' : 'ግባ'}
          </Link>
          <Link href="/login?mode=register" className="rounded-full bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800">
            {language === 'en' ? 'Create Account' : 'መለያ ፍጠር'}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-lg text-slate-700 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? '×' : '☰'}
        </button>
      </div>

      {isOpen && (
        <div id="mobile-navigation" className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)} className="text-sm font-medium text-slate-700">
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex gap-2">
              <Link href="/login" onClick={() => setIsOpen(false)} className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-center text-sm font-semibold text-slate-700">
                {language === 'en' ? 'Login' : 'ግባ'}
              </Link>
              <Link href="/login?mode=register" onClick={() => setIsOpen(false)} className="flex-1 rounded-full bg-blue-700 px-4 py-2 text-center text-sm font-semibold text-white">
                {language === 'en' ? 'Create Account' : 'መለያ ፍጠር'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
