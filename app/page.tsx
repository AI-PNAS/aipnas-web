import Image from 'next/image';
import Link from 'next/link';
import Header from '@/app/components/Header';

const waysItHelps = [
  {
    number: '01',
    title: 'Bring care teams together',
    description: 'Help approved health professionals and community partners coordinate around child nutrition.',
  },
  {
    number: '02',
    title: 'Support informed review',
    description: 'Organize relevant growth information to support thoughtful, professional review.',
  },
  {
    number: '03',
    title: 'Encourage timely support',
    description: 'Make it easier for care teams to recognize when a child may need additional attention.',
  },
];

const growthPrinciples = [
  'Age- and sex-aware interpretation',
  'Transparent, standards-informed guidance',
  'Professional review remains essential',
];

function SectionIcon({ kind }: { kind: 'care' | 'growth' | 'community' }) {
  const props = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'h-6 w-6',
    'aria-hidden': true as const,
  };

  if (kind === 'care') {
    return <svg {...props}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /><path d="M9 12h6M12 9v6" /></svg>;
  }
  if (kind === 'growth') {
    return <svg {...props}><path d="M4 19V5M4 19h16M8 16v-4M12 16V8M16 16V5M20 16v-7" /></svg>;
  }
  return <svg {...props}><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.2" /><path d="M3.5 19v-1a5.5 5.5 0 0 1 11 0v1M15 14a4.5 4.5 0 0 1 5.5 4.3v.7" /></svg>;
}

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <Header currentPage="home" />

      <section className="relative isolate border-b border-slate-200 bg-[#f4f8fc]">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-teal-100/60 blur-3xl" />
          <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-sky-100/70 blur-3xl" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-8 lg:px-10 lg:py-20">
          <div className="homepage-copy relative z-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-teal-900">
              <span className="h-2 w-2 rounded-full bg-teal-600" aria-hidden="true" />
              AI-PNAS · Ethiopia
            </p>
            <h1 className="mt-6 max-w-xl text-4xl font-black leading-[1.08] tracking-tight text-[#0b1f3a] sm:text-5xl lg:text-[3.55rem]">
              Detect Early.<br />
              <span className="text-teal-800">Save Lives.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              AI-powered child nutrition screening to support early identification, timely intervention, and healthier communities.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/services"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#123a63] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-950/10 transition duration-200 hover:-translate-y-0.5 hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Explore AI-PNAS <span aria-hidden="true">→</span>
              </Link>
              <Link
                href="#how-it-works"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-bold text-slate-800 transition duration-200 hover:-translate-y-0.5 hover:border-teal-400 hover:bg-white"
              >
                Learn How It Works
              </Link>
            </div>
            <p className="mt-5 max-w-lg text-xs leading-5 text-slate-500">
              A digital support platform for health teams and communities. Clinical decisions remain with qualified professionals.
            </p>
          </div>

          <div className="homepage-visual relative mx-auto w-full max-w-[36rem] pb-8 pt-3 sm:pb-10 lg:pt-0">
            <div className="homepage-photo-frame relative aspect-[1.18/1] overflow-hidden rounded-[2rem] border-[6px] border-white bg-[#dceaf0] shadow-[0_28px_70px_-30px_rgba(11,31,58,0.42)] sm:rounded-[2.4rem]">
              <Image
                src="/public/images/aipnas-logo.png/b.png"
                alt="A health worker gently measuring a child's upper arm during a community health visit"
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 560px"
                className="object-cover object-[53%_42%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071a2c]/45 via-transparent to-[#071a2c]/5" aria-hidden="true" />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/30 bg-[#071a2c]/75 px-4 py-3 text-white shadow-lg backdrop-blur-md sm:inset-x-5 sm:bottom-5 sm:px-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-200">Community-centered care</p>
                <p className="mt-1 text-sm font-medium sm:text-base">Supporting healthier starts for children.</p>
              </div>
            </div>

            <div className="homepage-risk-badge absolute -right-1 top-5 z-10 flex max-w-[14rem] items-center gap-3 rounded-2xl border border-red-100 bg-white/95 p-3.5 shadow-xl shadow-red-950/10 sm:-right-3 sm:top-10 sm:p-4">
              <span className="homepage-risk-ring relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                  <path d="M5 21V4m0 1c5-3 9 3 14 0v10c-5 3-9-3-14 0" />
                  <path d="M12 7v3m0 2h.01" />
                </svg>
                <span className="homepage-risk-dot absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-red-600" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-slate-900">Early Risk Detection</span>
                <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-red-700">Illustrative demonstration</span>
              </span>
            </div>

            <div className="homepage-data-chip homepage-data-chip-growth absolute -left-1 top-1/3 z-10 flex items-center gap-2.5 rounded-xl border border-white bg-white/95 px-3 py-2.5 text-xs font-bold text-slate-700 shadow-lg sm:-left-5 sm:px-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-800"><SectionIcon kind="growth" /></span>
              Growth guidance
            </div>
            <div className="homepage-data-chip homepage-data-chip-care absolute -bottom-1 right-4 z-10 flex items-center gap-2.5 rounded-xl border border-white bg-white/95 px-3 py-2.5 text-xs font-bold text-slate-700 shadow-lg sm:bottom-0 sm:right-8 sm:px-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-800"><SectionIcon kind="community" /></span>
              Care team support
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 bg-white py-14 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-800">How AI-PNAS works</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#0b1f3a] sm:text-4xl">Technology in support of better care.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              AI-PNAS is designed to help authorized teams organize information and coordinate appropriate support.
            </p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {waysItHelps.map((item) => (
              <article key={item.number} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 transition duration-200 hover:-translate-y-1 hover:border-teal-200 hover:bg-white hover:shadow-lg sm:p-6">
                <p className="text-xs font-black tracking-[0.16em] text-teal-800">{item.number}</p>
                <h3 className="mt-3 text-lg font-bold text-[#0b1f3a]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-[#f2f7fb] py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-5 px-5 sm:px-8 md:grid-cols-2 lg:px-10">
          <article className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800"><SectionIcon kind="care" /></div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-teal-800">Child nutrition screening</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0b1f3a]">A guided, professional process.</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Screening tools are part of the authenticated AI-PNAS workspace and are available only to authorized users. This public page does not collect child information or provide screening results.
            </p>
          </article>

          <article className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-800"><SectionIcon kind="growth" /></div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-sky-800">WHO-aligned growth assessment</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0b1f3a]">Standards-informed guidance.</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Authorized clinical teams can use WHO-aligned child growth standards as one source of context. Results require professional interpretation and are not displayed on this public site.
            </p>
            <ul className="mt-4 space-y-2">
              {growthPrinciples.map((principle) => (
                <li key={principle} className="flex items-start gap-2 text-xs leading-5 text-slate-600">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700" aria-hidden="true" />
                  {principle}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 md:grid-cols-[0.85fr_1.15fr] lg:px-10">
          <div className="relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-[#0b1f3a] p-6 text-white sm:p-8">
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full border border-white/10" aria-hidden="true" />
            <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border border-white/10" aria-hidden="true" />
            <span className="homepage-risk-ring relative flex h-12 w-12 items-center justify-center rounded-full bg-red-500/15 text-red-200">
              <span className="absolute inset-0 rounded-full border border-red-300/50" aria-hidden="true" />
              <span className="homepage-risk-dot absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-[#0b1f3a] bg-red-400" aria-hidden="true" />
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
                <path d="m12 3 9 16H3L12 3Z" /><path d="M12 9v4m0 3h.01" />
              </svg>
            </span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-red-200">Early risk identification</p>
            <p className="mt-2 text-xl font-bold">Notice concerns. Support timely review.</p>
            <p className="mt-3 text-xs leading-5 text-slate-300">
              Illustrative demonstration only — not a diagnosis, patient result, or alert about the pictured child.
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-800">Designed for responsible support</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#0b1f3a]">Early signals should lead to human care.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
              AI-PNAS aims to help authorized teams recognize when additional attention may be needed. It does not diagnose a child or replace clinical judgment, and the demonstration indicator shown here contains no patient data.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-slate-200 bg-[#f2f7fb] py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-5 sm:px-8 md:grid-cols-[1fr_auto] lg:px-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-800">About AI-PNAS</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[#0b1f3a]">Working toward healthier communities.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
              AI-PNAS brings together technology, public health, and local partnerships to support child nutrition services in Ethiopia.
            </p>
          </div>
          <Link href="/about" className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:border-teal-400 hover:text-teal-900">
            About AI-PNAS
          </Link>
        </div>
      </section>

      <footer className="bg-[#0b1f3a] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-9 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <div>
            <p className="text-lg font-black tracking-tight">AI-PNAS</p>
            <p className="mt-1 text-xs text-slate-300">Supporting child nutrition and healthier communities.</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-200">
            <Link href="/services" className="transition hover:text-teal-200">Services</Link>
            <Link href="/about" className="transition hover:text-teal-200">About</Link>
            <Link href="/contact" className="transition hover:text-teal-200">Contact</Link>
            <Link href="/login" className="transition hover:text-teal-200">Login</Link>
          </div>
          <p className="text-xs text-slate-400">© {new Date().getFullYear()} AI-PNAS</p>
        </div>
      </footer>
    </main>
  );
}
