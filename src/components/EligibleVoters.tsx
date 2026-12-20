
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { UserPlus, Trash2, CheckCircle, XCircle, RefreshCw } from "lucide-react";

type EligibleVoter = {
  id: string;
  election_id: string;
  email: string;
  is_approved: boolean;
  created_at: string;
};

export default function EligibleVoters({
  electionId,
}: {
  electionId: string;
}) {
  const [voters, setVoters] = useState<EligibleVoter[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function loadVoters() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("eligible_voters")
      .select("*")
      .eq("election_id", electionId)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setVoters((data || []) as EligibleVoter[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    if (electionId) loadVoters();
  }, [electionId]);

  async function addVoter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) return;

    setSaving(true);
    setError("");

    const { error } = await supabase
      .from("eligible_voters")
      .insert({
        election_id: electionId,
        email: cleanEmail,
        is_approved: true,
      });

    if (error) {
      setError(error.message);
    } else {
      setEmail("");
      await loadVoters();
    }

    setSaving(false);
  }

  async function toggleApproval(voter: EligibleVoter) {
    const { error } = await supabase
      .from("eligible_voters")
      .update({ is_approved: !voter.is_approved })
      .eq("id", voter.id)
      .eq("election_id", electionId);

    if (error) {
      setError(error.message);
    } else {
      await loadVoters();
    }
  }

  async function deleteVoter(id: string) {
    if (!confirm("Are you sure you want to remove this voter?")) return;

    const { error } = await supabase
      .from("eligible_voters")
      .delete()
      .eq("id", id)
      .eq("election_id", electionId);

    if (error) {
      setError(error.message);
    } else {
      await loadVoters();
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Eligible Voters
        </h2>
        <p className="text-sm text-slate-500">
          Add, approve, or remove voters for this election.
        </p>
      </div>

      <form onSubmit={addVoter} className="flex gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter voter email address"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
        />

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          <UserPlus size={17} />
          {saving ? "Adding..." : "Add"}
        </button>
      </form>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-700">
          Total voters: {voters.length}
        </p>

        <button
          onClick={loadVoters}
          className="flex items-center gap-2 text-sm text-blue-600"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="py-5 text-center text-sm text-slate-500">
          Loading voters...
        </p>
      ) : voters.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
          No eligible voters added yet.
        </p>
      ) : (
        <div className="space-y-3">
          {voters.map((voter) => (
            <div
              key={voter.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
            >
              <div className="min-w-0">
                <p className="break-all text-sm font-medium text-slate-800">
                  {voter.email}
                </p>

                <span
                  className={`mt-1 inline-block text-xs ${
                    voter.is_approved
                      ? "text-green-600"
                      : "text-amber-600"
                  }`}
                >
                  {voter.is_approved ? "Approved" : "Not approved"}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  onClick={() => toggleApproval(voter)}
                  title="Change approval"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  {voter.is_approved ? (
                    <XCircle size={18} />
                  ) : (
                    <CheckCircle size={18} />
                  )}
                </button>

                <button
                  onClick={() => deleteVoter(voter.id)}
                  title="Remove voter"
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
