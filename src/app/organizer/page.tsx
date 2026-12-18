
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

import {
  ShieldCheck,
  LayoutDashboard,
  Vote,
  Users,
  Settings,
  Plus,
  Search,
  CalendarDays,
  Clock,
  MoreHorizontal,
  LogOut,
  X,
  CheckCircle2,
  Menu,
  TrendingUp,
  Bell,
} from "lucide-react";

type Election = {
  id: number;
  name: string;
  description: string;
  start: string;
  end: string;
  status: "Upcoming" | "Closed";
  voters: number;
};

export default function OrganizerDashboard() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Current date is set after the component mounts.
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const [elections, setElections] = useState<Election[]>([
    {
      id: 1,
      name: "Campus Election 2026",
      description: "Student council annual election",
      start: "2026-12-20",
      end: "2026-12-25",
      status: "Upcoming",
      voters: 2450,
    },
    {
      id: 2,
      name: "Department Representative Election",
      description: "Computer Science department",
      start: "2026-12-10",
      end: "2026-12-15",
      status: "Closed",
      voters: 850,
    },
  ]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    start: "",
    end: "",
  });

  // Set the current date after mounting.
  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  // Check Supabase authentication.
  useEffect(() => {
    let mounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      if (!session) {
        setCheckingAuth(true);
        router.replace("/auth");
        return;
      }

      setUserEmail(session.user.email ?? "Organizer");
      setCheckingAuth(false);
    });

    async function checkUser() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error || !session) {
        router.replace("/auth");
        return;
      }

      setUserEmail(session.user.email ?? "Organizer");
      setCheckingAuth(false);
    }

    checkUser();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  // Logout.
  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setLoggingOut(false);
      return;
    }

    router.replace("/auth");
    router.refresh();
  }

  // Create temporary election.
  function createElection(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (new Date(form.end).getTime() <= new Date(form.start).getTime()) {
      alert("Election end date must be after its start date.");
      return;
    }

    const newElection: Election = {
      id: Date.now(),
      name: form.name.trim(),
      description: form.description.trim(),
      start: form.start,
      end: form.end,
      status: "Upcoming",
      voters: 0,
    };

    setElections((previous) => [...previous, newElection]);

    setForm({
      name: "",
      description: "",
      start: "",
      end: "",
    });

    setShowForm(false);
  }

  const filteredElections = elections.filter((election) =>
    election.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalVoters = elections.reduce(
    (sum, election) => sum + election.voters,
    0
  );

  // Calculate statistics only after the current date is available.
  const activeElections = currentDate
    ? elections.filter(
        (election) =>
          new Date(election.start).getTime() <= currentDate.getTime() &&
          new Date(election.end).getTime() >= currentDate.getTime()
      ).length
    : 0;

  const upcomingElections = currentDate
    ? elections.filter(
        (election) =>
          new Date(election.start).getTime() > currentDate.getTime()
      ).length
    : 0;

  // Authentication loading screen.
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-50">
        <div className="text-center">
          <ShieldCheck
            size={42}
            className="mx-auto mb-4 text-blue-600"
          />
          <p className="font-semibold text-slate-700">
            Checking organizer authentication...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F7FC] text-[#172554] md:flex">

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/30 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white p-6 transition-transform duration-300 md:sticky md:top-0 md:flex md:h-screen md:translate-x-0 md:flex-col ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white shadow-lg shadow-blue-100">
              <ShieldCheck size={26} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold">VoteSure</h1>
              <p className="text-xs text-slate-500">Organizer Portal</p>
            </div>
          </a>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          <a
            href="/organizer"
            className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3.5 text-sm font-semibold text-blue-700"
          >
            <LayoutDashboard size={20} />
            Dashboard
          </a>

          <a
            href="#elections"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
          >
            <Vote size={20} />
            Elections
          </a>

          <a
            href="#statistics"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
          >
            <Users size={20} />
            Voters
          </a>

          <a
            href="#settings"
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-blue-600"
          >
            <Settings size={20} />
            Settings
          </a>
        </nav>

        <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <ShieldCheck className="mb-3 text-blue-600" size={27} />
          <h3 className="font-bold text-[#172554]">Secure Workspace</h3>
          <p className="mt-2 text-xs leading-6 text-slate-600">
            Manage elections with secure and transparent voting.
          </p>
        </div>

        <div className="mt-auto border-t border-slate-100 pt-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {userEmail.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-bold">Organizer</p>
              <p className="max-w-[170px] truncate text-xs text-slate-500">
                {userEmail}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-50 hover:text-red-600 disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <section className="min-w-0 flex-1">

        {/* Top Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 md:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-slate-500">
                VoteSure / Organizer
              </p>
              <h2 className="text-lg font-bold">Dashboard</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
  <button
    aria-label="Notifications"
    className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
  >
    <Bell size={19} />
    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
  </button>

  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
    {userEmail.charAt(0).toUpperCase()}
  </div>

  <button
  type="button"
  onClick={handleLogout}
  disabled={loggingOut}
  className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
>
  <LogOut size={17} />
  Logout
</button>
</div>
        </header>

        {/* Dashboard Body */}
        <div className="p-5 md:p-9">

          {/* Welcome */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                Welcome back, Organizer!
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Here is what's happening with your elections.
              </p>
            </div>

            <button
              onClick={() => setShowForm(true)}
              className="rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
            >
              <Plus className="mr-2 inline" size={19} />
              Create Election
            </button>
          </div>

          {/* Statistics */}
          <div
            id="statistics"
            className="mb-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
          >
            {[
              {
                label: "Total Elections",
                value: elections.length.toString(),
                icon: Vote,
                color: "bg-blue-50 text-blue-600",
                detail: "All created elections",
              },
              {
                label: "Active Elections",
                value: activeElections.toString(),
                icon: CheckCircle2,
                color: "bg-green-50 text-green-600",
                detail: "Currently in progress",
              },
              {
                label: "Upcoming Elections",
                value: upcomingElections.toString(),
                icon: CalendarDays,
                color: "bg-purple-50 text-purple-600",
                detail: "Scheduled elections",
              },
              {
                label: "Eligible Voters",
                value: totalVoters.toLocaleString(),
                icon: Users,
                color: "bg-orange-50 text-orange-600",
                detail: "Across all elections",
              },
            ].map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">
                      {stat.label}
                    </span>

                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={22} />
                    </div>
                  </div>

                  <h3 className="text-3xl font-extrabold text-[#172554]">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {stat.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Election Section */}
          <div
            id="elections"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">
              <div>
                <h3 className="text-xl font-bold">All Elections</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Create and manage your election activities.
                </p>
              </div>

              <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:w-auto">
                <Search size={18} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search elections..."
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 sm:w-48"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {filteredElections.map((election) => (
                <div
                  key={election.id}
                  className="flex flex-wrap items-center justify-between gap-5 p-6 transition hover:bg-slate-50"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      <Vote size={25} />
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-[#172554]">
                        {election.name}
                      </h4>

                      <p className="mt-1 text-sm text-slate-500">
                        {election.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span>
                          <CalendarDays className="mr-1 inline" size={14} />
                          {election.start}
                        </span>

                        <span>
                          <Clock className="mr-1 inline" size={14} />
                          Until {election.end}
                        </span>

                        <span>
                          <Users className="mr-1 inline" size={14} />
                          {election.voters.toLocaleString()} voters
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        election.status === "Closed"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {election.status}
                    </span>

                    <button
                      title="More options"
                      className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-blue-600"
                    >
                      <MoreHorizontal size={21} />
                    </button>
                  </div>
                </div>
              ))}

              {filteredElections.length === 0 && (
                <div className="p-12 text-center">
                  <Search className="mx-auto mb-3 text-slate-300" size={35} />
                  <p className="font-semibold text-slate-600">
                    No elections found
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Try another search term.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Information */}
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                  <ShieldCheck size={24} />
                </div>

                <div>
                  <h3 className="font-bold">Election Security</h3>
                  <p className="text-xs text-slate-500">
                    Protecting your election data
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                VoteSure is designed to use database-level voting
                restrictions, access policies and cryptographic
                verification.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <TrendingUp size={24} />
                </div>

                <div>
                  <h3 className="font-bold">Election Management</h3>
                  <p className="text-xs text-slate-500">
                    Your workspace overview
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-600">
                Organize election schedules, manage eligible voters
                and monitor election activities from one workspace.
              </p>
            </div>
          </div>

          <p className="mt-9 text-center text-xs text-slate-400">
            © 2026 VoteSure. Secure Elections. Verifiable Results.
          </p>
        </div>
      </section>

      {/* Create Election Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-2xl">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-extrabold text-[#172554]">
                  Create Election
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter your election information.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={createElection} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Election Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Student Council Election"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                </label>

                <textarea
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe your election..."
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Election Start
                </label>

                <input
                  type="datetime-local"
                  required
                  value={form.start}
                  onChange={(e) =>
                    setForm({ ...form, start: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Election End
                </label>

                <input
                  type="datetime-local"
                  required
                  min={form.start || undefined}
                  value={form.end}
                  onChange={(e) =>
                    setForm({ ...form, end: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
                >
                  Create Election
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
