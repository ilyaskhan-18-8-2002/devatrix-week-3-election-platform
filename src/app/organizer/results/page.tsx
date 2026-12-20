
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  BarChart3,
  ArrowLeft,
  RefreshCw,
  Trophy,
  LockKeyhole,
} from "lucide-react";

type Election = {
  id: string;
  title: string;
  sealed_results: boolean;
};

type Result = {
  candidate_id: string;
  candidate_name: string;
  position_id: string;
  position_title: string;
  vote_count: number;
};

export default function ElectionResultsPage() {
  const router = useRouter();

  const [elections, setElections] = useState<Election[]>([]);
  const [selectedElection, setSelectedElection] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/auth");
      return;
    }

    await loadElections(user.id);
    setLoading(false);
  }

  async function loadElections(userId: string) {
    const { data, error } = await supabase
      .from("elections")
      .select("id, title, sealed_results")
      .eq("created_by", userId)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load elections: " + error.message);
      return;
    }

    setElections(data || []);
  }

  async function loadResults(electionId: string) {
    setSelectedElection(electionId);
    setResults([]);
    setMessage("");

    if (!electionId) return;

    const election = elections.find((item) => item.id === electionId);

    if (!election) {
      setMessage("Election not found.");
      return;
    }

    if (election.sealed_results) {
      setMessage("Results are currently sealed. The organizer must release them first.");
      return;
    }

    setLoadingResults(true);

    const { data, error } = await supabase.rpc(
      "get_election_results",
      {
        p_election_id: electionId,
      }
    );

    setLoadingResults(false);

    if (error) {
      setMessage("Could not load results: " + error.message);
      return;
    }

    const formattedResults: Result[] = (data || []).map((item: any) => ({
      candidate_id: item.candidate_id,
      candidate_name: item.candidate_name,
      position_id: item.position_id,
      position_title: item.position_title,
      vote_count: Number(item.vote_count),
    }));

    setResults(formattedResults);

    if (formattedResults.length === 0) {
      setMessage("No votes have been recorded for this election yet.");
    }
  }

  const totalVotes = results.reduce(
    (sum, result) => sum + result.vote_count,
    0
  );

  const positions = [...new Set(results.map((r) => r.position_id))];

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading results...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => router.push("/organizer")}
          className="mb-6 flex items-center gap-2 text-blue-400"
        >
          <ArrowLeft size={18} /> Back to Organizer
        </button>

        <div className="mb-8 flex items-center gap-3">
          <BarChart3 size={32} className="text-blue-400" />
          <div>
            <h1 className="text-3xl font-bold">Election Results</h1>
            <p className="text-slate-400">
              Secure candidate-wise voting results
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <label className="mb-2 block text-sm text-slate-300">
            Select Election
          </label>

          <select
            value={selectedElection}
            onChange={(e) => loadResults(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
          >
            <option value="">Choose an election</option>

            {elections.map((election) => (
              <option key={election.id} value={election.id}>
                {election.title}
                {election.sealed_results ? " (Sealed)" : ""}
              </option>
            ))}
          </select>

          <button
            onClick={() =>
              selectedElection && loadResults(selectedElection)
            }
            disabled={!selectedElection || loadingResults}
            className="mt-4 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 disabled:opacity-40"
          >
            <RefreshCw size={16} />
            {loadingResults ? "Refreshing..." : "Refresh Results"}
          </button>
        </div>

        {message && (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-blue-800 bg-blue-950 p-4 text-blue-200">
            {message.includes("sealed") && <LockKeyhole size={20} />}
            {message}
          </div>
        )}

        {selectedElection &&
          !elections.find((e) => e.id === selectedElection)?.sealed_results &&
          !loadingResults &&
          results.length > 0 && (
            <>
              <div className="mb-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-slate-400">Total Votes</p>
                  <h2 className="mt-2 text-3xl font-bold">
                    {totalVotes}
                  </h2>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
                  <p className="text-slate-400">Positions With Votes</p>
                  <h2 className="mt-2 text-3xl font-bold">
                    {positions.length}
                  </h2>
                </div>
              </div>

              {positions.map((positionId) => {
                const positionResults = results
                  .filter((r) => r.position_id === positionId)
                  .sort((a, b) => b.vote_count - a.vote_count);

                const winner = positionResults[0];

                return (
                  <section
                    key={positionId}
                    className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-6"
                  >
                    <h2 className="mb-5 text-xl font-bold">
                      {positionResults[0]?.position_title}
                    </h2>

                    {winner && (
                      <div className="mb-5 flex items-center gap-3 rounded-lg bg-green-950 p-4">
                        <Trophy className="text-yellow-400" />
                        <div>
                          <p className="text-xs text-green-300">
                            Leading candidate
                          </p>
                          <p className="font-bold">
                            {winner.candidate_name}
                          </p>
                        </div>
                      </div>
                    )}

                    {positionResults.map((result) => {
                      const maxVotes = Math.max(
                        ...positionResults.map((r) => r.vote_count),
                        1
                      );

                      return (
                        <div
                          key={result.candidate_id}
                          className="mb-5"
                        >
                          <div className="mb-2 flex justify-between gap-3">
                            <span>{result.candidate_name}</span>
                            <span className="font-bold">
                              {result.vote_count} votes
                            </span>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-blue-500"
                              style={{
                                width: `${
                                  (result.vote_count / maxVotes) * 100
                                }%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </section>
                );
              })}
            </>
          )}
      </div>
    </main>
  );
}
