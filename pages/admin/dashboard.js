import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import specialties from "../../data/specialties";
import cities from "../../data/cities";

const TABS = ["Doctors", "Blogs", "Appointments", "Messages"];

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState("Doctors");

  useEffect(() => {
    fetch("/api/auth/admin-me")
      .then((res) => res.json())
      .then((data) => {
        if (!data.admin) {
          router.replace("/admin/login");
        } else {
          setAdmin(data.admin);
        }
      })
      .finally(() => setChecking(false));
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/admin-logout", { method: "POST" });
    router.push("/admin/login");
  }

  if (checking || !admin) return null;

  return (
    <>
      <Head>
        <title>Admin Dashboard | HealthNavo</title>
      </Head>
      <div className="min-h-screen bg-teal-50/40">
        <header className="flex items-center justify-between bg-teal-900 px-6 py-4">
          <p className="font-display text-lg font-bold text-white">HealthNavo Admin</p>
          <div className="flex items-center gap-4 text-sm text-teal-50">
            <span>{admin.email}</span>
            <button onClick={handleLogout} className="rounded-full border border-white/30 px-4 py-1.5 hover:bg-white/10">
              Logout
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-6 flex gap-2">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  tab === t ? "bg-teal-700 text-white" : "bg-white text-teal-900 hover:bg-teal-100"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {tab === "Doctors" && <DoctorsTab />}
          {tab === "Blogs" && <BlogsTab />}
          {tab === "Appointments" && <AppointmentsTab />}
          {tab === "Messages" && <MessagesTab />}
        </div>
      </div>
    </>
  );
}

function DoctorsTab() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterSpecialty, setFilterSpecialty] = useState("");
  const [filterCity, setFilterCity] = useState("");
  const [form, setForm] = useState({
    name: "",
    specialtySlug: specialties[0].slug,
    citySlug: cities[0].slug,
    experience: 5,
    fee: 499,
    qualification: "MBBS, MD",
  });
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    const params = new URLSearchParams({ pageSize: "500" });
    if (filterSpecialty) params.set("specialty", filterSpecialty);
    if (filterCity) params.set("city", filterCity);
    fetch(`/api/doctors?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => setDoctors(data.doctors || []))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filterSpecialty, filterCity]);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    const specialty = specialties.find((s) => s.slug === form.specialtySlug);
    const city = cities.find((c) => c.slug === form.citySlug);
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          specialtyName: specialty?.name,
          cityName: city?.name,
          tab: specialty?.tab,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create doctor");
      setForm({ ...form, name: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Remove this doctor listing?")) return;
    await fetch(`/api/doctors/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="rounded-card border border-teal-100 bg-white p-5">
        <p className="font-display text-sm font-semibold text-teal-900">Add a Doctor</p>
        {error && <p className="mt-2 rounded-lg bg-clay-500/10 px-3 py-2 text-xs text-clay-500">{error}</p>}
        <form onSubmit={handleCreate} className="mt-3 space-y-2">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <select
            value={form.specialtySlug}
            onChange={(e) => setForm({ ...form, specialtySlug: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          >
            {specialties.map((s) => (
              <option key={s.slug} value={s.slug}>{s.name}</option>
            ))}
          </select>
          <select
            value={form.citySlug}
            onChange={(e) => setForm({ ...form, citySlug: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          >
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              placeholder="Experience (yrs)"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="w-1/2 rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
            />
            <input
              type="number"
              placeholder="Fee (₹)"
              value={form.fee}
              onChange={(e) => setForm({ ...form, fee: e.target.value })}
              className="w-1/2 rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
            />
          </div>
          <input
            placeholder="Qualification"
            value={form.qualification}
            onChange={(e) => setForm({ ...form, qualification: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <button className="w-full rounded-lg bg-teal-700 py-2 text-sm font-semibold text-white hover:bg-teal-900">
            Add Doctor
          </button>
        </form>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          <select
            value={filterSpecialty}
            onChange={(e) => setFilterSpecialty(e.target.value)}
            className="rounded-lg border border-teal-100 px-3 py-2 text-sm"
          >
            <option value="">All specialities</option>
            {specialties.map((s) => (
              <option key={s.slug} value={s.slug}>{s.name}</option>
            ))}
          </select>
          <select
            value={filterCity}
            onChange={(e) => setFilterCity(e.target.value)}
            className="rounded-lg border border-teal-100 px-3 py-2 text-sm"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <span className="self-center text-sm text-teal-900/50">{doctors.length} doctors</span>
        </div>

        <div className="overflow-x-auto rounded-card border border-teal-100 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-teal-50 text-xs uppercase tracking-wide text-teal-900/60">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Speciality</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-teal-50">
              {loading && (
                <tr><td className="px-4 py-4 text-teal-900/50" colSpan={5}>Loading...</td></tr>
              )}
              {!loading &&
                doctors.slice(0, 100).map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-3">{d.name}</td>
                    <td className="px-4 py-3">{d.specialtyName}</td>
                    <td className="px-4 py-3">{d.cityName}</td>
                    <td className="px-4 py-3 font-mono">₹{d.fee}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDelete(d.id)} className="text-clay-500 hover:underline">
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          {!loading && doctors.length > 100 && (
            <p className="px-4 py-3 text-xs text-teal-900/40">Showing first 100 of {doctors.length} results.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function BlogsTab() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", slug: "", category: "General", author: "HealthNavo Team", excerpt: "", content: "" });
  const [error, setError] = useState("");

  function load() {
    setLoading(true);
    fetch("/api/blogs")
      .then((res) => res.json())
      .then((data) => setBlogs(data.blogs || []))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, content: [form.content] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create article");
      setForm({ title: "", slug: "", category: "General", author: "HealthNavo Team", excerpt: "", content: "" });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(slug) {
    if (!confirm("Delete this article?")) return;
    await fetch(`/api/blogs/${slug}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="rounded-card border border-teal-100 bg-white p-5">
        <p className="font-display text-sm font-semibold text-teal-900">Add an Article</p>
        {error && <p className="mt-2 rounded-lg bg-clay-500/10 px-3 py-2 text-xs text-clay-500">{error}</p>}
        <form onSubmit={handleCreate} className="mt-3 space-y-2">
          <input
            required
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <input
            required
            placeholder="URL slug (e.g. my-article)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <input
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <textarea
            placeholder="Excerpt"
            rows={2}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <textarea
            placeholder="Article body"
            rows={4}
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-lg border border-teal-100 px-3 py-2 text-sm outline-none focus:border-teal-500"
          />
          <button className="w-full rounded-lg bg-teal-700 py-2 text-sm font-semibold text-white hover:bg-teal-900">
            Publish Article
          </button>
        </form>
      </div>

      <div className="overflow-x-auto rounded-card border border-teal-100 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-teal-50 text-xs uppercase tracking-wide text-teal-900/60">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-teal-50">
            {loading && <tr><td className="px-4 py-4 text-teal-900/50" colSpan={4}>Loading...</td></tr>}
            {!loading &&
              blogs.map((b) => (
                <tr key={b.slug}>
                  <td className="px-4 py-3">{b.title}</td>
                  <td className="px-4 py-3">{b.category}</td>
                  <td className="px-4 py-3">{b.date}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(b.slug)} className="text-clay-500 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AppointmentsTab() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/appointments")
      .then((res) => res.json())
      .then((data) => setAppointments(data.appointments || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="overflow-x-auto rounded-card border border-teal-100 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-teal-50 text-xs uppercase tracking-wide text-teal-900/60">
          <tr>
            <th className="px-4 py-3">Doctor</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Slot</th>
            <th className="px-4 py-3">Fee</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-teal-50">
          {loading && <tr><td className="px-4 py-4 text-teal-900/50" colSpan={5}>Loading...</td></tr>}
          {!loading && appointments.length === 0 && (
            <tr><td className="px-4 py-4 text-teal-900/50" colSpan={5}>No appointments booked yet.</td></tr>
          )}
          {!loading &&
            appointments.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3">{a.doctorName}</td>
                <td className="px-4 py-3">{a.date}</td>
                <td className="px-4 py-3">{a.slot}</td>
                <td className="px-4 py-3 font-mono">₹{a.fee}</td>
                <td className="px-4 py-3">{a.status}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

function MessagesTab() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/contact")
      .then((res) => res.json())
      .then((data) => setMessages(data.messages || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-3">
      {loading && <p className="text-sm text-teal-900/50">Loading...</p>}
      {!loading && messages.length === 0 && (
        <p className="rounded-card border border-teal-100 bg-white p-6 text-sm text-teal-900/60">
          No contact messages yet.
        </p>
      )}
      {!loading &&
        messages
          .slice()
          .reverse()
          .map((m) => (
            <div key={m.id} className="rounded-card border border-teal-100 bg-white p-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-teal-900">{m.name}</p>
                <span className="text-xs text-teal-900/40">{new Date(m.createdAt).toLocaleString("en-IN")}</span>
              </div>
              <p className="text-sm text-teal-900/60">{m.email}</p>
              <p className="mt-2 text-sm text-teal-900/80">{m.message}</p>
            </div>
          ))}
    </div>
  );
}
