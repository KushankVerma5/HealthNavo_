import { useEffect, useState } from "react";
import Head from "next/head";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAppContext } from "../contexts/AppContext";

export default function MyHealthPage() {
  const { user, userLoading, openLogin } = useAppContext();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetch("/api/appointments")
      .then((res) => res.json())
      .then((data) => setAppointments(data.appointments || []))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <>
      <Head>
        <title>My Health | HealthNavo</title>
        <meta name="description" content="View your upcoming and past appointments on HealthNavo." />
      </Head>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-10 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-teal-900">My Health</h1>

        {!userLoading && !user && (
          <div className="mt-8 rounded-card border border-teal-100 bg-white p-8 text-center">
            <p className="text-sm text-teal-900/70">Log in to see your appointments and health records.</p>
            <button
              onClick={openLogin}
              className="mt-4 rounded-full bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-teal-900"
            >
              Login
            </button>
          </div>
        )}

        {user && (
          <div className="mt-6">
            <h2 className="font-display text-lg font-semibold text-teal-900">Your Appointments</h2>
            {loading && <p className="mt-3 text-sm text-teal-900/60">Loading...</p>}
            {!loading && appointments.length === 0 && (
              <p className="mt-3 rounded-card border border-teal-100 bg-white p-6 text-sm text-teal-900/60">
                You don&apos;t have any appointments yet. Book one from any speciality page.
              </p>
            )}
            <div className="mt-4 space-y-3">
              {appointments
                .slice()
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .map((a) => (
                  <div key={a.id} className="rounded-card border border-teal-100 bg-white p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-base font-semibold text-teal-900">{a.doctorName}</p>
                      <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                        {a.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-teal-900/70">
                      {a.specialtyName} · {a.cityName}
                    </p>
                    <p className="mt-1 text-sm text-teal-900/70">
                      {new Date(a.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} ·{" "}
                      {a.slot}
                    </p>
                    <p className="mt-2 font-mono text-sm text-teal-900">₹{a.fee} paid</p>
                  </div>
                ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
