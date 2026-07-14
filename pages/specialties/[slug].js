import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import DoctorCard from "../../components/DoctorCard";
import specialties, { getSpecialtyBySlug } from "../../data/specialties";
import cities from "../../data/cities";

export async function getStaticPaths() {
  return {
    paths: specialties.map((s) => ({ params: { slug: s.slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const specialty = getSpecialtyBySlug(params.slug);
  if (!specialty) return { notFound: true };
  return { props: { specialty } };
}

const SORTS = [
  { value: "experience", label: "Experience: High to Low" },
  { value: "fee_asc", label: "Fee: Low to High" },
  { value: "fee_desc", label: "Fee: High to Low" },
  { value: "rating", label: "Rating: High to Low" },
];

export default function SpecialtyPage({ specialty }) {
  const [city, setCity] = useState("delhi");
  const [sort, setSort] = useState("experience");
  const [onlyToday, setOnlyToday] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = new URLSearchParams({
      specialty: specialty.slug,
      city,
      sort,
      pageSize: "12",
      ...(onlyToday ? { availableToday: "true" } : {}),
    });
    fetch(`/api/doctors?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) setDoctors(data.doctors || []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [specialty.slug, city, sort, onlyToday]);

  return (
    <>
      <Head>
        <title>{specialty.name} Doctors Online — Consult in 15 Minutes | HealthNavo</title>
        <meta name="description" content={specialty.blurb} />
        <meta property="og:title" content={`${specialty.name} Consultation | HealthNavo`} />
        <meta property="og:description" content={specialty.blurb} />
      </Head>
      <Header />
      <main>
        <section className="bg-teal-900 py-10">
          <div className="mx-auto max-w-7xl px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <span className="text-4xl">{specialty.icon}</span>
              <div>
                <h1 className="font-display text-3xl font-bold text-white">{specialty.name}</h1>
                <p className="mt-1 max-w-2xl text-sm text-teal-50/80">{specialty.long}</p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {specialty.subSpecialties.map((sub) => (
                <span key={sub} className="rounded-full bg-white/10 px-3 py-1 text-xs text-teal-50">
                  {sub}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
            {/* Filters */}
            <aside className="space-y-6">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-teal-900/60">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
                >
                  {cities.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-teal-900/60">
                  Sort By
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
                >
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-teal-900/80">
                <input
                  type="checkbox"
                  checked={onlyToday}
                  onChange={(e) => setOnlyToday(e.target.checked)}
                  className="h-4 w-4 rounded border-teal-300 text-teal-700"
                />
                Available today only
              </label>

              <div className="rounded-card bg-teal-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-900/60">Commonly treats</p>
                <ul className="mt-2 space-y-1 text-sm text-teal-900/70">
                  {specialty.treats.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Doctor list */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-teal-900">
                  {specialty.short} Doctors in {cities.find((c) => c.slug === city)?.name}
                </h2>
                <span className="text-sm text-teal-900/50">{doctors.length} doctors</span>
              </div>
              {loading && (
                <p className="rounded-card border border-teal-100 bg-white p-6 text-sm text-teal-900/60">
                  Loading doctors...
                </p>
              )}
              {!loading && doctors.length === 0 && (
                <p className="rounded-card border border-teal-100 bg-white p-6 text-sm text-teal-900/60">
                  No doctors match these filters right now — try removing the &ldquo;available today&rdquo; filter.
                </p>
              )}
              {!loading &&
                doctors.map((doc) => <DoctorCard key={doc.id} doctor={doc} />)}
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-2">
            <span className="text-sm text-teal-900/60">Explore other specialities:</span>
            {specialties
              .filter((s) => s.slug !== specialty.slug)
              .slice(0, 6)
              .map((s) => (
                <Link
                  key={s.slug}
                  href={`/specialties/${s.slug}`}
                  className="rounded-full bg-teal-50 px-3 py-1 text-sm text-teal-700 hover:bg-teal-100"
                >
                  {s.short}
                </Link>
              ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
