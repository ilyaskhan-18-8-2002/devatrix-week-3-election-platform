
"use client";

import EligibleVoters from "@/components/EligibleVoters";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck, LayoutDashboard, Vote, Users, Settings, Plus,
  Search, CalendarDays, Clock, LogOut, X, CheckCircle2,
  Menu, TrendingUp, Bell, Pencil, Trash2, UserPlus,
  FileText, ArrowLeft, Save, Lock, Unlock
} from "lucide-react";

type Election = {
  id: string;
  name: string;
  description: string;
  start: string;
  end: string;
  status: "Upcoming" | "Closed";
  voters: number;
  sealed_results: boolean;
};

type Position = {
  id: string;
  election_id: string;
  title: string;
  description: string | null;
};

type Candidate = {
  id: string;
  position_id: string;
  name: string;
  email: string | null;
  manifesto: string | null;
  photo_url: string | null;
};

export default function OrganizerDashboard() {
  const router = useRouter();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [savingElection, setSavingElection] = useState(false);
  const [loadingElections, setLoadingElections] = useState(true);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  const [elections, setElections] = useState<Election[]>([]);

  const [totalVoters, setTotalVoters] = useState(0);
  
  const [updatingResults, setUpdatingResults] = useState<string | null>(null);

  // Position and candidate management
  const [selectedElection, setSelectedElection] = useState<Election | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loadingPositions, setLoadingPositions] = useState(false);
  const [savingPosition, setSavingPosition] = useState(false);
  const [savingCandidate, setSavingCandidate] = useState(false);

  const [positionForm, setPositionForm] = useState({
    title: "",
    description: "",
  });

  const [editingPosition, setEditingPosition] = useState<string | null>(null);

  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [editingCandidate, setEditingCandidate] = useState<string | null>(null);

  const [candidateForm, setCandidateForm] = useState({
    name: "",
    email: "",
    manifesto: "",
  });

  const [form, setForm] = useState({
    name: "",
    description: "",
    start: "",
    end: "",
  });

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  // Load elections from Supabase
 async function loadElections() {
  setLoadingElections(true);

  const { data, error } = await supabase
    .from("elections")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading elections:", error.message);
    alert("Could not load elections: " + error.message);
    setLoadingElections(false);
    return;
  }

  const electionRows = (data ?? []) as Array<{
    id: string;
    title: string;
    description: string | null;
    start_at: string;
    end_at: string;
    status: string;
    sealed_results: boolean | null;
  }>;

  const electionIds = electionRows.map((row) => row.id);

  let voterCounts: Record<string, number> = {};

  if (electionIds.length > 0) {
    const { data: voterRows, error: voterError } = await supabase
      .from("eligible_voters")
      .select("election_id")
      .in("election_id", electionIds)
      .eq("is_approved", true);

    if (voterError) {
      console.error("Could not load eligible voters:", voterError.message);
      setTotalVoters(0);
    } else {
      const approvedVoters = (voterRows ?? []) as Array<{
        election_id: string;
      }>;

      approvedVoters.forEach((voter) => {
        voterCounts[voter.election_id] =
          (voterCounts[voter.election_id] ?? 0) + 1;
      });

      setTotalVoters(approvedVoters.length);
    }
  } else {
    setTotalVoters(0);
  }

  setElections(
    electionRows.map((row) => ({
      id: row.id,
      name: row.title,
      description: row.description ?? "",
      start: row.start_at,
      end: row.end_at,
      status: row.status === "closed" ? "Closed" : "Upcoming",
      voters: voterCounts[row.id] ?? 0,
      sealed_results: row.sealed_results ?? false,
    }))
  );

  setLoadingElections(false);
}

  // Authentication
  useEffect(() => {
    let mounted = true;

    async function checkUser() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error || !data.session) {
        router.replace("/auth");
        return;
      }

      setUserEmail(data.session.user.email ?? "Organizer");
      setCheckingAuth(false);
      await loadElections();
    }

    checkUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      if (!session) {
        router.replace("/auth");
      } else {
        setUserEmail(session.user.email ?? "Organizer");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  // Logout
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

  // Seal or release election results
  async function toggleResults(election: Election) {
    const newSealedStatus = !election.sealed_results;

    const action = newSealedStatus ? "seal" : "release";

    const confirmed = confirm(
      `Are you sure you want to ${action} results for "${election.name}"?`
    );

    if (!confirmed) return;

    setUpdatingResults(election.id);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      alert("Please log in again.");
      setUpdatingResults(null);
      return;
    }

    const { error } = await supabase
      .from("elections")
      .update({ sealed_results: newSealedStatus })
      .eq("id", election.id)
      .eq("created_by", user.id);

    if (error) {
      console.error("Results status update error:", error.message);
      alert("Could not update results status: " + error.message);
      setUpdatingResults(null);
      return;
    }

    setElections((previous) =>
      previous.map((item) =>
        item.id === election.id
          ? { ...item, sealed_results: newSealedStatus }
          : item
      )
    );

    setSelectedElection((previous) =>
      previous?.id === election.id
        ? { ...previous, sealed_results: newSealedStatus }
        : previous
    );

    alert(
      newSealedStatus
        ? "Election results sealed successfully!"
        : "Election results released successfully!"
    );

    setUpdatingResults(null);
  }

  // Create election
  async function createElection(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const startDate = new Date(form.start);
    const endDate = new Date(form.end);

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      alert("Please enter valid election details and dates.");
      return;
    }

    setSavingElection(true);

    const { data, error } = await supabase
      .from("elections")
      .insert({
        title: form.name.trim(),
        description: form.description.trim(),
        start_at: startDate.toISOString(),
        end_at: endDate.toISOString(),
        status: "scheduled",
      })
      .select()
      .single();

    if (error) {
      alert("Could not create election: " + error.message);
      setSavingElection(false);
      return;
    }

    setElections((previous) => [{
      id: data.id,
      name: data.title,
      description: data.description ?? "",
      start: data.start_at,
      end: data.end_at,
      status: data.status === "closed" ? "Closed" : "Upcoming",
      voters: 0,
      sealed_results: data.sealed_results ?? false,
    }, ...previous]);

    setForm({ name: "", description: "", start: "", end: "" });
    setShowForm(false);
    setSavingElection(false);

    alert("Election created successfully!");
  }

  // Open election position manager
  async function openElectionManager(election: Election) {
    setSelectedElection(election);
    setPositions([]);
    setCandidates([]);
    setLoadingPositions(true);
    setPositionForm({ title: "", description: "" });
    setEditingPosition(null);

    const { data: positionData, error: positionError } = await supabase
      .from("positions")
      .select("*")
      .eq("election_id", election.id)
      .order("created_at", { ascending: true });

    if (positionError) {
      alert("Could not load positions: " + positionError.message);
      setLoadingPositions(false);
      return;
    }

    const loadedPositions = (positionData ?? []) as Position[];
    setPositions(loadedPositions);

    if (loadedPositions.length > 0) {
      const ids = loadedPositions.map((position) => position.id);

      const { data: candidateData, error: candidateError } = await supabase
        .from("candidates")
        .select("*")
        .in("position_id", ids)
        .order("created_at", { ascending: true });

      if (candidateError) {
        alert("Could not load candidates: " + candidateError.message);
      } else {
        setCandidates((candidateData ?? []) as Candidate[]);
      }
    }

    setLoadingPositions(false);
  }

  // Add or update position
  async function savePosition(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedElection || !positionForm.title.trim()) {
      alert("Please enter a position name.");
      return;
    }

    setSavingPosition(true);

    if (editingPosition) {
      const { data, error } = await supabase
        .from("positions")
        .update({
          title: positionForm.title.trim(),
          description: positionForm.description.trim(),
        })
        .eq("id", editingPosition)
        .select()
        .single();

      if (error) {
        alert("Could not update position: " + error.message);
        setSavingPosition(false);
        return;
      }

      setPositions((previous) =>
        previous.map((position) =>
          position.id === editingPosition ? data as Position : position
        )
      );

      setEditingPosition(null);
      alert("Position updated successfully!");
    } else {
      const { data, error } = await supabase
        .from("positions")
        .insert({
          election_id: selectedElection.id,
          title: positionForm.title.trim(),
          description: positionForm.description.trim(),
        })
        .select()
        .single();

      if (error) {
        alert("Could not create position: " + error.message);
        setSavingPosition(false);
        return;
      }

      setPositions((previous) => [...previous, data as Position]);
      alert("Position added successfully!");
    }

    setPositionForm({ title: "", description: "" });
    setSavingPosition(false);
  }

  // Edit position
  function editPosition(position: Position) {
    setEditingPosition(position.id);
    setPositionForm({
      title: position.title,
      description: position.description ?? "",
    });
  }

  // Delete position
  async function deletePosition(position: Position) {
    if (!confirm(`Delete "${position.title}" and all its candidates?`)) return;

    const { error } = await supabase
      .from("positions")
      .delete()
      .eq("id", position.id);

    if (error) {
      alert("Could not delete position: " + error.message);
      return;
    }

    setPositions((previous) =>
      previous.filter((item) => item.id !== position.id)
    );

    setCandidates((previous) =>
      previous.filter((item) => item.position_id !== position.id)
    );

    alert("Position deleted successfully.");
  }

  // Open candidate form
  function openCandidateForm(position: Position, candidate?: Candidate) {
    setSelectedPosition(position);

    if (candidate) {
      setEditingCandidate(candidate.id);
      setCandidateForm({
        name: candidate.name,
        email: candidate.email ?? "",
        manifesto: candidate.manifesto ?? "",
      });
    } else {
      setEditingCandidate(null);
      setCandidateForm({ name: "", email: "", manifesto: "" });
    }

    setShowCandidateForm(true);
  }

  // Add or update candidate
  async function saveCandidate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!selectedPosition || !candidateForm.name.trim()) {
      alert("Please enter the candidate name.");
      return;
    }

    setSavingCandidate(true);

    const candidateData = {
      name: candidateForm.name.trim(),
      email: candidateForm.email.trim() || null,
      manifesto: candidateForm.manifesto.trim() || null,
    };

    if (editingCandidate) {
      const { data, error } = await supabase
        .from("candidates")
        .update(candidateData)
        .eq("id", editingCandidate)
        .select()
        .single();

      if (error) {
        alert("Could not update candidate: " + error.message);
        setSavingCandidate(false);
        return;
      }

      setCandidates((previous) =>
        previous.map((item) =>
          item.id === editingCandidate ? data as Candidate : item
        )
      );

      alert("Candidate updated successfully!");
    } else {
      const { data, error } = await supabase
        .from("candidates")
        .insert({
          position_id: selectedPosition.id,
          ...candidateData,
        })
        .select()
        .single();

      if (error) {
        alert("Could not add candidate: " + error.message);
        setSavingCandidate(false);
        return;
      }

      setCandidates((previous) => [...previous, data as Candidate]);
      alert("Candidate added successfully!");
    }

    setShowCandidateForm(false);
    setCandidateForm({ name: "", email: "", manifesto: "" });
    setEditingCandidate(null);
    setSavingCandidate(false);
  }

  // Delete candidate
  async function deleteCandidate(candidate: Candidate) {
    if (!confirm(`Delete candidate "${candidate.name}"?`)) return;

    const { error } = await supabase
      .from("candidates")
      .delete()
      .eq("id", candidate.id);

    if (error) {
      alert("Could not delete candidate: " + error.message);
      return;
    }

    setCandidates((previous) =>
      previous.filter((item) => item.id !== candidate.id)
    );

    alert("Candidate deleted successfully.");
  }

  const filteredElections = elections.filter((election) =>
    election.name.toLowerCase().includes(search.toLowerCase())
  );

  const activeElections = currentDate
    ? elections.filter((election) =>
        new Date(election.start) <= currentDate &&
        new Date(election.end) >= currentDate
      ).length
    : 0;

  const upcomingElections = currentDate
    ? elections.filter((election) =>
        new Date(election.start) > currentDate
      ).length
    : 0;

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-blue-50">
        <div className="text-center">
          <ShieldCheck size={42} className="mx-auto mb-4 text-blue-600" />
          <p className="font-semibold text-slate-700">
            Checking organizer authentication...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F7FC] text-[#172554] md:flex">

      {sidebarOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/30 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-slate-200 bg-white p-6 transition-transform duration-300 md:sticky md:top-0 md:flex md:h-screen md:translate-x-0 md:flex-col ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="mb-10 flex items-center justify-between">
          <a href="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white">
              <ShieldCheck size={26} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">VoteSure</h1>
              <p className="text-xs text-slate-500">Organizer Portal</p>
            </div>
          </a>
          <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 md:hidden">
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
            <LayoutDashboard size={20} /> Dashboard
          </a>

          <a
            href="#elections"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <Vote size={20} /> Elections
          </a>

          <a
            href="/organizer/results"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <TrendingUp size={20} /> Election Results
          </a>

         <a
  href="/voter"
  onClick={() => setSidebarOpen(false)}
  className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-600 hover:bg-slate-50"
>
  <Users size={20} /> Voters
</a>

          <a
            href="/settings"
            className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            <Settings size={20} /> Settings
          </a>
        </nav>

        <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <ShieldCheck className="mb-3 text-blue-600" size={27} />
          <h3 className="font-bold">Secure Workspace</h3>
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
              <p className="max-w-[170px] truncate text-xs text-slate-500">{userEmail}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} disabled={loggingOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-red-600 disabled:opacity-50">
            <LogOut size={18} /> {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main dashboard */}
      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur md:px-9">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg border border-slate-200 p-2 md:hidden">
              <Menu size={21} />
            </button>
            <div>
              <p className="text-xs text-slate-500">VoteSure / Organizer</p>
              <h2 className="text-lg font-bold">Dashboard</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button aria-label="Notifications" className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            </button>
<button
  onClick={handleLogout}
  disabled={loggingOut}
  title="Logout"
  className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 hover:bg-red-100 hover:text-red-600"
>
  {userEmail.charAt(0).toUpperCase()}
</button>          </div>
        </header>

        <div className="p-5 md:p-9">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
            <div>
              <h2 className="text-2xl font-extrabold md:text-3xl">Welcome back, Organizer!</h2>
              <p className="mt-2 text-sm text-slate-500">Here is what's happening with your elections.</p>
            </div>
            <button onClick={() => setShowForm(true)} className="rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-blue-700">
              <Plus className="mr-2 inline" size={19} /> Create Election
            </button>
          </div>

          {/* Statistics */}
          <div id="statistics" className="mb-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total Elections", value: elections.length.toString(), icon: Vote, color: "bg-blue-50 text-blue-600", detail: "All created elections" },
              { label: "Active Elections", value: activeElections.toString(), icon: CheckCircle2, color: "bg-green-50 text-green-600", detail: "Currently in progress" },
              { label: "Upcoming Elections", value: upcomingElections.toString(), icon: CalendarDays, color: "bg-purple-50 text-purple-600", detail: "Scheduled elections" },
              { label: "Eligible Voters", value: totalVoters.toLocaleString(), icon: Users, color: "bg-orange-50 text-orange-600", detail: "Across all elections" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-500">{stat.label}</span>
                    <div className={`rounded-xl p-3 ${stat.color}`}><Icon size={22} /></div>
                  </div>
                  <h3 className="text-3xl font-extrabold">{stat.value}</h3>
                  <p className="mt-2 text-xs text-slate-500">{stat.detail}</p>
                </div>
              );
            })}
          </div>

          {/* Elections */}
          <div id="elections" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">
              <div>
                <h3 className="text-xl font-bold">All Elections</h3>
                <p className="mt-1 text-sm text-slate-500">Create and manage your election activities.</p>
              </div>
              <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:w-auto">
                <Search size={18} className="text-slate-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search elections..." className="w-full bg-transparent text-sm outline-none sm:w-48" />
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {loadingElections ? (
                <div className="p-12 text-center text-sm text-slate-500">Loading elections...</div>
              ) : filteredElections.map((election) => (
                <div key={election.id} className="flex flex-wrap items-center justify-between gap-5 p-6 hover:bg-slate-50">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600"><Vote size={25} /></div>
                    <div className="min-w-0">
                      <h4 className="font-bold">{election.name}</h4>
                      <p className="mt-1 text-sm text-slate-500">{election.description}</p>
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span><CalendarDays className="mr-1 inline" size={14} />{new Date(election.start).toLocaleString()}</span>
                        <span><Clock className="mr-1 inline" size={14} />Until {new Date(election.end).toLocaleString()}</span>
                        <span><Users className="mr-1 inline" size={14} />{election.voters} voters</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${election.status === "Closed" ? "bg-slate-100 text-slate-600" : "bg-blue-50 text-blue-700"}`}>
                      {election.status}
                    </span>

                    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      election.sealed_results
                        ? "bg-orange-100 text-orange-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {election.sealed_results ? "Results Sealed" : "Results Released"}
                    </span>

                    <button
                      onClick={() => openElectionManager(election)}
                      className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Manage Positions
                    </button>

                    <button
                      onClick={() => toggleResults(election)}
                      disabled={updatingResults === election.id}
                      className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                        election.sealed_results
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-orange-100 text-orange-700 hover:bg-orange-200"
                      }`}
                    >
                      {election.sealed_results
                        ? <Unlock size={16} />
                        : <Lock size={16} />
                      }

                      {updatingResults === election.id
                        ? "Updating..."
                        : election.sealed_results
                          ? "Release Results"
                          : "Seal Results"
                      }
                    </button>
                  </div>
                </div>
              ))}

              {!loadingElections && filteredElections.length === 0 && (
                <div className="p-12 text-center">
                  <Search className="mx-auto mb-3 text-slate-300" size={35} />
                  <p className="font-semibold text-slate-600">No elections found</p>
                  <p className="mt-1 text-sm text-slate-400">Create an election or try another search.</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
              <ShieldCheck size={24} className="mb-3 text-blue-600" />
              <h3 className="font-bold">Election Security</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">Protecting election data with database restrictions and access policies.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <TrendingUp size={24} className="mb-3 text-green-600" />
              <h3 className="font-bold">Election Management</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">Organize schedules, positions, candidates and manifestos.</p>
            </div>
          </div>

          <p className="mt-9 text-center text-xs text-slate-400">© 2026 VoteSure. Secure Elections. Verifiable Results.</p>
        </div>
      </section>

      {/* Create Election Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-extrabold">Create Election</h3>
                <p className="mt-1 text-sm text-slate-500">Enter your election information.</p>
              </div>
              <button onClick={() => setShowForm(false)}><X size={22} /></button>
            </div>

            <form onSubmit={createElection} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">Election Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Student Council Election" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">Description</label>
                <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Describe your election..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">Election Start</label>
                <input type="datetime-local" required value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold">Election End</label>
                <input type="datetime-local" required min={form.start || undefined} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none" />
              </div>
              <div className="flex gap-3 pt-3">
                <button type="button" onClick={() => setShowForm(false)} disabled={savingElection} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold">Cancel</button>
                <button type="submit" disabled={savingElection} className="flex-1 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50">
                  {savingElection ? "Saving..." : "Create Election"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Position Management Modal */}
      {selectedElection && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-6">
          <div className="my-auto max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-8">

            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <button
                  onClick={() => setSelectedElection(null)}
                  className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-600"
                >
                  <ArrowLeft size={17} /> Back to Dashboard
                </button>

                <h2 className="text-2xl font-extrabold">Manage Positions</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedElection.name}
                </p>
              </div>

              <button
                onClick={() => setSelectedElection(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* Position Form */}
            <form
              onSubmit={savePosition}
              className="mb-7 rounded-2xl border border-blue-100 bg-blue-50 p-5"
            >
              <h3 className="mb-4 font-bold">
                {editingPosition ? "Edit Position" : "Add New Position"}
              </h3>

              <div className="grid gap-4 md:grid-cols-2">
                <input
                  required
                  value={positionForm.title}
                  onChange={(e) =>
                    setPositionForm({
                      ...positionForm,
                      title: e.target.value,
                    })
                  }
                  placeholder="Position title (e.g. President)"
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                />

                <input
                  value={positionForm.description}
                  onChange={(e) =>
                    setPositionForm({
                      ...positionForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Position description"
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={savingPosition}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <Save size={17} />
                  {savingPosition
                    ? "Saving..."
                    : editingPosition
                    ? "Update Position"
                    : "Add Position"}
                </button>

                {editingPosition && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPosition(null);
                      setPositionForm({ title: "", description: "" });
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            {/* Positions and Candidates */}
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">Positions and Candidates</h3>
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {positions.length} positions
              </span>
            </div>

            {loadingPositions ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Loading positions...
              </div>
            ) : positions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <Vote className="mx-auto mb-3 text-slate-300" size={38} />
                <p className="font-semibold text-slate-600">No positions yet</p>
                <p className="mt-1 text-sm text-slate-400">
                  Add your first position using the form above.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {positions.map((position) => {
                  const positionCandidates = candidates.filter(
                    (candidate) => candidate.position_id === position.id
                  );

                  return (
                    <div
                      key={position.id}
                      className="rounded-2xl border border-slate-200 p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h4 className="text-lg font-bold">{position.title}</h4>
                          <p className="mt-1 text-sm text-slate-500">
                            {position.description || "No description provided."}
                          </p>
                          <p className="mt-2 text-xs font-semibold text-blue-600">
                            {positionCandidates.length} candidates
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => editPosition(position)}
                            title="Edit position"
                            className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => deletePosition(position)}
                            title="Delete position"
                            className="rounded-lg border border-slate-200 p-2 text-red-500 hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>

                      {/* Candidates Section */}
                      <div className="mt-5 border-t border-slate-100 pt-4">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <h5 className="flex items-center gap-2 font-semibold">
                            <Users size={17} /> Candidates
                          </h5>

                          <button
                            onClick={() => openCandidateForm(position)}
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                          >
                            <UserPlus size={15} /> Add Candidate
                          </button>
                        </div>

                        {positionCandidates.length === 0 ? (
                          <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                            No candidates added to this position yet.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {positionCandidates.map((candidate) => (
                              <div
                                key={candidate.id}
                                className="rounded-xl bg-slate-50 p-4"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <h6 className="font-bold">{candidate.name}</h6>
                                    <p className="mt-1 text-xs text-slate-500">
                                      {candidate.email || "No email provided"}
                                    </p>
                                  </div>

                                  <div className="flex gap-2">
                                    <button
                                      onClick={() =>
                                        openCandidateForm(position, candidate)
                                      }
                                      title="Edit candidate"
                                      className="rounded-lg border border-slate-200 bg-white p-2 text-blue-600 hover:bg-blue-50"
                                    >
                                      <Pencil size={16} />
                                    </button>

                                    <button
                                      onClick={() => deleteCandidate(candidate)}
                                      title="Delete candidate"
                                      className="rounded-lg border border-slate-200 bg-white p-2 text-red-500 hover:bg-red-50"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </div>

                                <div className="mt-3 rounded-lg border border-slate-200 bg-white p-3">
                                  <p className="mb-1 flex items-center gap-2 text-xs font-bold text-slate-600">
                                    <FileText size={14} /> Manifesto
                                  </p>
                                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                    {candidate.manifesto || "No manifesto provided yet."}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Eligible Voter Management */}
            <div className="mt-8 border-t border-slate-200 pt-6">
              <EligibleVoters electionId={selectedElection.id} />
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Candidate Modal */}
      {showCandidateForm && selectedPosition && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold">
                  {editingCandidate ? "Edit Candidate" : "Add Candidate"}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Position: {selectedPosition.title}
                </p>
              </div>
              <button
                onClick={() => setShowCandidateForm(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={saveCandidate} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">Candidate Name</label>
                <input
                  required
                  value={candidateForm.name}
                  onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })}
                  placeholder="Enter candidate full name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Email Address</label>
                <input
                  type="email"
                  value={candidateForm.email}
                  onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })}
                  placeholder="candidate@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Candidate Manifesto</label>
                <textarea
                  rows={5}
                  value={candidateForm.manifesto}
                  onChange={(e) => setCandidateForm({ ...candidateForm, manifesto: e.target.value })}
                  placeholder="Write the candidate's plans, goals and promises..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCandidateForm(false)}
                  disabled={savingCandidate}
                  className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingCandidate}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <Save size={17} />
                  {savingCandidate
                    ? "Saving..."
                    : editingCandidate
                    ? "Update Candidate"
                    : "Save Candidate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
