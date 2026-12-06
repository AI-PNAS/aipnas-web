import Header from '@/app/components/Header';

const services = [
  {
    title: 'Care coordination',
    description: 'Support authorized care teams in coordinating child nutrition services.',
  },
  {
    title: 'Community programs',
    description: 'Help approved organizations support families and local health initiatives.',
  },
  {
    title: 'Health education',
    description: 'Share practical information that supports healthy child nutrition and growth.',
  },
  {
    title: 'Digital collaboration',
    description: 'Connect caregivers, community partners, and health professionals around care.',
  },
  {
    title: 'Responsible technology',
    description: 'Use digital tools to assist people-centered services and informed decisions.',
  },
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <Header currentPage="services" />

      <div className="mx-auto max-w-6xl px-6 py-16 md:px-10">
        <section className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-teal-700">Services</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-900 md:text-5xl">
            Support for child health and nutrition.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            AI-PNAS works with approved organizations and care teams to support families and communities.
          </p>
        </section>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <div key={service.title} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-4 inline-flex rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-teal-700">
                Service
              </div>
              <h2 className="text-2xl font-semibold text-slate-900">{service.title}</h2>
              <p className="mt-3 text-base leading-7 text-slate-600">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
