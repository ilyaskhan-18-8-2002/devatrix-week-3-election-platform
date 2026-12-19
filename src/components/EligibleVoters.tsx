
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { X, UserPlus, Trash2, Users, Loader2 } from "lucide-react";

type EligibleVoter = {
  id: string;
  election_id: string;
  email: string;
  created_at: string;
};

type Props = {
  electionId: string;
  electionName: string;
  onClose: () => void;
};

export default function EligibleVoters({
  electionId,
  electionName,
  onClose,
}: Props) {
  const [voters, setVoters] = useState<EligibleVoter[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function loadVoters() {
    setLoading(true);

    const { data, error } = await supabase
      .from("eligible_voters")
      .select("*")
      .eq("election_id", electionId)
      .order("created_at", { ascending: false });

    if (error) {
      alert("Could not load eligible voters: " + error.message);
    } else {
      setVoters((data ?? []) as EligibleVoter[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadVoters();
  }, [electionId]);

  async function addVoter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      alert("Please enter a valid email address.");
      return;
    }

    setSaving(true);

    const { data, error } = await supabase
      .from("eligible_voters")
      .insert({
        election_id: electionId,
        email: normalizedEmail,
      })
      .select()
      .single();

    if (error) {
      if (error.code === "23505") {
        alert("This email is already approved for this election.");
      } else {
        alert("Could not add voter: " + error.message);
      }

      setSaving(false);
      return;
    }

    setVoters((previous) => [data as EligibleVoter, ...previous]);
    setEmail("");
    setSaving(false);
    alert("Eligible voter added successfully!");
  }

  async function removeVoter(voter: EligibleVoter) {
    if (!confirm(`Remove ${voter.email} from this election?`)) return;

    setDeletingId(voter.id);

    const { error } = await supabase
      .from("eligible_voters")
      .delete()
      .eq("id", voter.id);

    if (error) {
      alert("Could not remove voter: " + error.message);
      setDeletingId(null);
      return;
    }

    setVoters((previous) =>
      previous.filter((item) => item.id !== voter.id)
    );

    setDeletingId(null);
    alert("Voter removed successfully.");
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
      <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-blue-600">
              <Users size={22} />
              <span className="text-sm font-semibold">Voter Eligibility</span>
            </div>
            <h2 className="text-xl font-extrabold">Eligible Voters</h2>
            <p className="mt-1 text-sm text-slate-500">{electionName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={addVoter} className="mb-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter voter's email address"
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <UserPlus size={17} />
            {saving ? "Adding..." : "Add Voter"}
          </button>
        </form>

        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold">Approved Email Addresses</h3>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {voters.length} voters
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
            <Loader2 className="animate-spin" size={20} />
            Loading voters...
          </div>
        ) : voters.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
            <Users className="mx-auto mb-3 text-slate-300" size={35} />
            <p className="font-semibold text-slate-600">No eligible voters yet</p>
            <p className="mt-1 text-sm text-slate-400">
              Add an email address to approve a voter.
            </p>
          </div>
        ) : (
          <div className="max-h-80 space-y-3 overflow-y-auto">
            {voters.map((voter) => (
              <div
                key={voter.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="min-w-0">
                  <p className="break-all text-sm font-semibold text-slate-700">
                    {voter.email}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Added {new Date(voter.created_at).toLocaleDateString()}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeVoter(voter)}
                  disabled={deletingId === voter.id}
                  title="Remove voter"
                  className="shrink-0 rounded-lg border border-red-100 bg-white p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                >
                  {deletingId === voter.id ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Trash2 size={17} />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
