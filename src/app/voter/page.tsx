
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Election = {
  id: string;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string;
  status: string;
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

export default function VoterPage() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState("");
  const [elections, setElections] = useState<Election[]>([]);
  const [selectedElection, setSelectedElection] =
    useState<Election | null>(null);

  const [positions, setPositions] = useState<Position[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidates, setSelectedCandidates] =
    useState<Record<string, string>>({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState("");

  const [receiptInput, setReceiptInput] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");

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

    setUserEmail(user.email || "");
    await loadElections();
    setLoading(false);
  }

  async function loadElections() {
    const { data, error } = await supabase
      .from("elections")
      .select("id, title, description, start_at, end_at, status")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage("Could not load elections: " + error.message);
      return;
    }

    setElections(data || []);
  }

  async function openElection(election: Election) {
    setSelectedElection(election);
    setPositions([]);
    setCandidates([]);
    setSelectedCandidates({});
    setReceipt("");
    setMessage("Loading election...");

    const { data: positionData, error: positionError } =
      await supabase
        .from("positions")
        .select("*")
        .eq("election_id", election.id);

    if (positionError) {
      setMessage(positionError.message);
      return;
    }

    const loadedPositions = (positionData || []) as Position[];
    setPositions(loadedPositions);

    if (loadedPositions.length === 0) {
      setMessage("No positions have been added to this election.");
      return;
    }

    const positionIds = loadedPositions.map((p) => p.id);

    const { data: candidateData, error: candidateError } =
      await supabase
        .from("candidates")
        .select("*")
        .in("position_id", positionIds);

    if (candidateError) {
      setMessage(candidateError.message);
      return;
    }

    setCandidates((candidateData || []) as Candidate[]);
    setMessage("");
  }

  async function submitVote(position: Position) {
    if (!selectedElection) return;

    const candidateId = selectedCandidates[position.id];

    if (!candidateId) {
      setMessage("Please select a candidate first.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to submit your vote? You cannot change it afterward."
    );

    if (!confirmed) return;

    setSubmitting(true);
    setMessage("");

    const { data, error } = await supabase.rpc("cast_vote", {
      p_election_id: selectedElection.id,
      p_position_id: position.id,
      p_candidate_id: candidateId,
    });

    setSubmitting(false);

    if (error) {
      setMessage("Vote submission failed: " + error.message);
      return;
    }

    setReceipt(String(data));
    setSelectedCandidates((previous) => ({
      ...previous,
      [position.id]: "",
    }));

    setMessage(
      "Your vote was submitted successfully. Save your receipt."
    );
  }

  async function verifyReceipt() {
    if (!receiptInput.trim()) {
      setVerificationMessage("Enter your receipt first.");
      return;
    }

    setVerificationMessage("Verifying...");

    const { data, error } = await supabase.rpc(
      "verify_vote_receipt",
      {
        p_receipt_hash: receiptInput.trim(),
      }
    );

    if (error) {
      setVerificationMessage("Verification failed: " + error.message);
      return;
    }

    setVerificationMessage(
      data === true
        ? "Receipt verified: your vote record exists."
        : "Receipt not found or invalid."
    );
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/auth");
  }

  function isVotingOpen(election: Election) {
    const now = new Date().getTime();

    return (
      now >= new Date(election.start_at).getTime() &&
      now <= new Date(election.end_at).getTime() &&
      election.status.toLowerCase() !== "closed"
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading voter dashboard...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-blue-400">
              VoteSure
            </h1>
            <p className="text-sm text-slate-400">
              Secure Voter Dashboard
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-300">
              {userEmail}
            </span>
            <button
              onClick={logout}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        {message && (
          <div className="mb-5 rounded-lg border border-blue-800 bg-blue-950 p-4 text-sm text-blue-200">
            {message}
          </div>
        )}

        {!selectedElection ? (
          <>
            <h2 className="mb-2 text-2xl font-bold">
              Available Elections
            </h2>
            <p className="mb-6 text-slate-400">
              Select an election to view its positions and candidates.
            </p>

            <div className="grid gap-5 md:grid-cols-2">
              {elections.map((election) => (
                <div
                  key={election.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <h3 className="mb-2 text-xl font-semibold">
                    {election.title}
                  </h3>

                  <p className="mb-4 text-sm text-slate-400">
                    {election.description || "No description available."}
                  </p>

                  <p className="mb-2 text-sm text-slate-400">
                    Starts: {new Date(election.start_at).toLocaleString()}
                  </p>

                  <p className="mb-4 text-sm text-slate-400">
                    Ends: {new Date(election.end_at).toLocaleString()}
                  </p>

                  <div className="mb-4">
                    <span className={`rounded-full px-3 py-1 text-xs ${
                      isVotingOpen(election)
                        ? "bg-green-900 text-green-300"
                        : "bg-slate-800 text-slate-400"
                    }`}>
                      {isVotingOpen(election) ? "Voting Open" : "Not Open"}
                    </span>
                  </div>

                  <button
                    onClick={() => openElection(election)}
                    className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold hover:bg-blue-700"
                  >
                    View Election
                  </button>
                </div>
              ))}

              {elections.length === 0 && (
                <p className="text-slate-400">
                  No elections are available.
                </p>
              )}
            </div>
          </>
        ) : (
          <>
            <button
              onClick={() => {
                setSelectedElection(null);
                setMessage("");
                setReceipt("");
              }}
              className="mb-6 text-blue-400 hover:text-blue-300"
            >
              ← Back to Elections
            </button>

            <h2 className="mb-2 text-2xl font-bold">
              {selectedElection.title}
            </h2>

            <p className="mb-6 text-slate-400">
              Select one candidate for each position and submit your vote.
            </p>

            {positions.map((position) => {
              const positionCandidates = candidates.filter(
                (candidate) => candidate.position_id === position.id
              );

              return (
                <section
                  key={position.id}
                  className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <h3 className="mb-2 text-xl font-semibold">
                    {position.title}
                  </h3>

                  <p className="mb-5 text-sm text-slate-400">
                    {position.description}
                  </p>

                  <div className="grid gap-4 md:grid-cols-2">
                    {positionCandidates.map((candidate) => (
                      <label
                        key={candidate.id}
                        className={`cursor-pointer rounded-lg border p-4 ${
                          selectedCandidates[position.id] === candidate.id
                            ? "border-blue-500 bg-blue-950"
                            : "border-slate-700 bg-slate-950"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name={position.id}
                            checked={
                              selectedCandidates[position.id] === candidate.id
                            }
                            onChange={() =>
                              setSelectedCandidates((previous) => ({
                                ...previous,
                                [position.id]: candidate.id,
                              }))
                            }
                          />

                          <div>
                            <h4 className="font-semibold">
                              {candidate.name}
                            </h4>
                            {candidate.manifesto && (
                              <p className="mt-1 text-sm text-slate-400">
                                {candidate.manifesto}
                              </p>
                            )}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>

                  {positionCandidates.length === 0 && (
                    <p className="text-sm text-slate-400">
                      No candidates available for this position.
                    </p>
                  )}

                  <button
                    disabled={
                      submitting ||
                      !selectedCandidates[position.id] ||
                      positionCandidates.length === 0 ||
                      !isVotingOpen(selectedElection)
                    }
                    onClick={() => submitVote(position)}
                    className="mt-5 rounded-lg bg-green-600 px-5 py-3 font-semibold hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {submitting ? "Submitting..." : "Submit Vote"}
                  </button>
                </section>
              );
            })}

            {receipt && (
              <section className="mt-6 rounded-xl border border-green-700 bg-green-950 p-6">
                <h3 className="mb-3 text-xl font-bold text-green-300">
                  Vote Submitted Successfully
                </h3>

                <p className="mb-3 text-sm text-green-200">
                  Save this receipt. You can use it to verify your vote record.
                </p>

                <div className="break-all rounded-lg bg-slate-950 p-4 font-mono text-sm">
                  {receipt}
                </div>

                <button
                  onClick={() =>
                    navigator.clipboard.writeText(receipt)
                  }
                  className="mt-4 rounded-lg bg-green-700 px-4 py-2 hover:bg-green-600"
                >
                  Copy Receipt
                </button>
              </section>
            )}
          </>
        )}

        <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-2 text-xl font-bold">
            Verify Vote Receipt
          </h2>

          <p className="mb-4 text-sm text-slate-400">
            Enter your receipt to check whether its vote record exists.
          </p>

          <input
            type="text"
            value={receiptInput}
            onChange={(e) => setReceiptInput(e.target.value)}
            placeholder="Paste your receipt hash"
            className="mb-3 w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
          />

          <button
            onClick={verifyReceipt}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700"
          >
            Verify Receipt
          </button>

          {verificationMessage && (
            <p className="mt-4 text-sm text-blue-300">
              {verificationMessage}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
