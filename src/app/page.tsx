
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

import {
  ShieldCheck,
  Vote,
  Users,
  BarChart3,
  ArrowRight,
  LockKeyhole,
  Fingerprint,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: LockKeyhole,
    title: "Secure Elections",
    description:
      "Protect election activities with secure authentication and reliable voting controls.",
    color: "bg-blue-100 text-blue-600",
  },
  {
    icon: Fingerprint,
    title: "Vote Verification",
    description:
      "Verify submitted votes using unique SHA-256 cryptographic receipts.",
    color: "bg-purple-100 text-purple-600",
  },
  {
    icon: BarChart3,
    title: "Transparent Results",
    description:
      "Monitor election participation and view clear, organized election results.",
    color: "bg-green-100 text-green-600",
  },
];

type ElectionStats = {
  eligible_voters: number;
  votes_cast: number;
  voter_turnout: number;
};

export default function Home() {
  const [stats, setStats] = useState<ElectionStats>({
    eligible_voters: 0,
    votes_cast: 0,
    voter_turnout: 0,
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    async function loadStatistics() {
      const { data, error } = await supabase.rpc(
        "get_public_election_stats"
      );

      if (error) {
        console.error("Statistics loading error:", error.message);
        setStatsError("Statistics currently unavailable.");
        setStatsLoading(false);
        return;
      }

      const result = Array.isArray(data) ? data[0] : data;

      if (result) {
        setStats({
          eligible_voters: Number(result.eligible_voters) || 0,
          votes_cast: Number(result.votes_cast) || 0,
          voter_turnout: Number(result.voter_turnout) || 0,
        });
      }

      setStatsLoading(false);
    }

    loadStatistics();
  }, []);

  const formatNumber = (value: number) =>
    new Intl.NumberFormat("en-US").format(value);

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F9FE] text-slate-900">

      {/* Navbar */}
      <nav className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <a href="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <ShieldCheck size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#172554]">
                VoteSure
              </h1>
              <p className="text-xs font-medium tracking-wide text-slate-500">
                SECURE ELECTIONS
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-9 text-sm font-semibold text-slate-600 md:flex">
            <a href="#home" className="transition hover:text-blue-600">
              Home
            </a>
            <a href="#features" className="transition hover:text-blue-600">
              Features
            </a>
          </div>

          <a
            href="/auth"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
          >
            Get Started
            <ArrowRight size={18} />
          </a>

        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative px-6 py-20 md:py-28">

        <div className="pointer-events-none absolute -right-40 -top-20 h-[500px] w-[500px] rounded-full bg-blue-200/30 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-purple-200/20 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

          {/* Hero Content */}
          <div>

            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2.5 shadow-sm">
              <Sparkles size={16} className="text-blue-600" />
              <span className="text-sm font-semibold text-blue-700">
                A Smarter Way to Conduct Elections
              </span>
            </div>

            <h2 className="text-5xl font-extrabold leading-[1.15] tracking-tight text-[#172554] md:text-6xl xl:text-7xl">
              Your Vote.
              <br />
              Your Voice.
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
                Your Future.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 md:text-lg">
              Experience a smarter, safer and more transparent
              way to conduct digital elections. Vote confidently
              and verify your participation with VoteSure.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">

              <a
                href="/auth"
                className="group flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-xl shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700"
              >
                Start Voting
                <ArrowRight
                  size={19}
                  className="transition group-hover:translate-x-1"
                />
              </a>

              <a
                href="/auth"
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:bg-blue-50"
              >
                Organizer Portal
              </a>

            </div>

            {/* Trust Indicators */}
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4 border-t border-slate-200 pt-7">

              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CheckCircle2 size={18} className="text-green-600" />
                Secure Voting
              </div>

              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CheckCircle2 size={18} className="text-green-600" />
                Vote Verification
              </div>

              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <CheckCircle2 size={18} className="text-green-600" />
                Transparent Results
              </div>

            </div>
          </div>

          {/* Dashboard Preview */}
          <div className="relative">

            <div className="absolute -inset-5 rounded-[35px] bg-gradient-to-br from-blue-200/60 to-purple-100/60 blur-2xl" />

            <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-blue-900/10 md:p-8">

              {/* Dashboard Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-6">

                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Live Platform Statistics
                  </div>

                  <h3 className="mt-2 text-xl font-extrabold text-[#172554] md:text-2xl">
                    VoteSure Overview
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Real statistics from all elections
                  </p>
                </div>

                <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">
                  <Vote size={27} />
                </div>

              </div>

              {/* Dynamic Statistics */}
              <div className="mt-7 grid grid-cols-2 gap-4">

                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <Users size={22} />
                  </div>

                  <p className="text-3xl font-extrabold text-[#172554]">
                    {statsLoading
                      ? "..."
                      : formatNumber(stats.eligible_voters)}
                  </p>

                  <p className="mt-2 text-sm font-medium text-slate-500">
                    Eligible Voters
                  </p>
                </div>

                <div className="rounded-2xl border border-green-100 bg-green-50/70 p-5">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-600">
                    <Vote size={22} />
                  </div>

                  <p className="text-3xl font-extrabold text-[#172554]">
                    {statsLoading
                      ? "..."
                      : formatNumber(stats.votes_cast)}
                  </p>

                  <p className="mt-2 text-sm font-medium text-slate-500">
                    Votes Cast
                  </p>
                </div>

              </div>

              {/* Dynamic Turnout */}
              <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-5">

                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-700">
                    Voter Turnout
                  </span>

                  <span className="text-xl font-extrabold text-blue-600">
                    {statsLoading
                      ? "..."
                      : `${stats.voter_turnout.toFixed(1)}%`}
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-700"
                    style={{
                      width: `${Math.min(stats.voter_turnout, 100)}%`,
                    }}
                  />
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  {statsError ||
                    (statsLoading
                      ? "Loading live statistics..."
                      : "Calculated from approved voters and submitted votes.")}
                </p>

              </div>

              {/* Security Card */}
              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-green-100 bg-green-50 p-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-green-600 shadow-sm">
                  <ShieldCheck size={27} />
                </div>

                <div>
                  <h4 className="font-bold text-green-800">
                    Secure & Verifiable
                  </h4>

                  <p className="mt-1 text-xs leading-5 text-green-700">
                    Cryptographic verification for submitted votes.
                  </p>
                </div>

                <CheckCircle2
                  size={22}
                  className="ml-auto shrink-0 text-green-600"
                />

              </div>

            </div>

            {/* Floating Security Badge */}
            <div className="absolute -bottom-7 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex">
              <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                <ShieldCheck size={23} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#172554]">
                  VoteSure Security
                </p>
                <p className="text-xs text-slate-500">
                  Designed for trusted elections
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-slate-200 bg-white px-6 py-20 md:py-24"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <span className="rounded-full bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-600">
              Why VoteSure
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#172554] md:text-4xl">
              Everything Your Election Needs
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-500">
              A reliable digital election platform focused on
              security, transparency and voter confidence.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-2xl border border-slate-200 bg-[#FAFBFF] p-8 transition duration-300 hover:-translate-y-2 hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <div className={`mb-6 inline-flex rounded-2xl p-4 ${feature.color} transition group-hover:scale-110`}>
                    <Icon size={28} />
                  </div>

                  <h3 className="text-xl font-bold text-[#172554]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-sm font-bold text-blue-600">
                    Built for confidence
                    <ArrowRight size={16} />
                  </div>
                </div>
              );
            })}

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-6 py-7">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">

          <a href="/" className="flex items-center gap-2">
            <ShieldCheck className="text-blue-600" size={24} />
            <span className="font-extrabold text-[#172554]">
              VoteSure
            </span>
          </a>

          <p className="text-center text-xs text-slate-500">
            © 2026 VoteSure. Secure Elections. Verifiable Results.
          </p>

        </div>
      </footer>

    </main>
  );
}
