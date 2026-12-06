import Header from '@/app/components/Header';

export default function ContactPage() {
  const links = [
    { label: 'Telegram', href: 'https://t.me/campusppt' },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/belay-k-54743720a' },
    { label: 'Facebook', href: 'https://facebook.com/belaykassanew.wasie' },
    { label: 'Instagram', href: 'https://instagram.com/belaykassanew' },
    { label: 'Telegram Group', href: 'https://t.me/+5pqSNuCO18syZjg0' },
    { label: 'Website', href: 'https://belaykassanew.netlify.app' },
  ];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Header currentPage="contact" />
      <section className="mx-auto max-w-4xl px-6 py-16 md:px-10">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-blue-700">Contact</p>
        <h1 className="mt-4 text-4xl font-black md:text-6xl">Start a conversation with AI-PNAS.</h1>

        <section className="mt-10 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm md:p-8">
          <p className="text-sm font-bold uppercase tracking-[0.25em] text-teal-700">Official support</p>
          <h2 className="mt-3 text-2xl font-black text-slate-950 md:text-3xl">AI-PNAS Support &amp; Contact</h2>
          <p className="mt-4 max-w-2xl leading-7 text-slate-600">
            For technical assistance, account support, organization registration, research access, or general inquiries, please contact the AI-PNAS support team.
          </p>

          <div className="mt-7 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-black text-slate-950">Email support</h3>
              <div className="mt-3 flex flex-col gap-2">
                <a href="mailto:kassanewbelay@gmail.com" className="break-all font-bold text-blue-700 hover:text-blue-900">
                  kassanewbelay@gmail.com
                </a>
                <a href="mailto:addisulal@gmail.com" className="break-all font-bold text-blue-700 hover:text-blue-900">
                  addisulal@gmail.com
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-black text-slate-950">Phone &amp; WhatsApp support</h3>
              <div className="mt-3 flex flex-col gap-3">
                <a
                  href="https://wa.me/251980353791"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-700 hover:text-emerald-900"
                >
                  +251 980 353 791
                </a>
                <a
                  href="https://wa.me/251980354112"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-700 hover:text-emerald-900"
                >
                  +251 980 354 112
                </a>
              </div>
            </div>
          </div>

          <p className="mt-7 text-center text-lg font-black text-slate-950 md:text-xl">
            AI-PNAS – Detect Early. Save Lives.
          </p>
        </section>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold">Organizations</h2>
            <p className="mt-3 leading-7 text-slate-600">Use an existing AI-PNAS account to identify your organization and role before requesting a facility or NGO onboarding review.</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="font-bold">Clinical safety</h2>
            <p className="mt-3 leading-7 text-slate-600">AI-PNAS supports people-centered child health programs. It does not replace emergency care or qualified clinical judgment.</p>
          </div>
        </div>
        <section className="mt-10">
          <h2 className="text-2xl font-bold text-slate-950">Connect with Belay Kassanew</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl border border-slate-200 bg-white px-5 py-4 font-bold text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
