
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck,
  ArrowLeft,
  User,
  Mail,
  Lock,
  LogOut,
  Save,
  CheckCircle2,
} from "lucide-react";

export default function SettingsPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/auth");
        return;
      }

      setEmail(data.user.email ?? "");
      setName(data.user.user_metadata?.full_name ?? "");
      setLoading(false);
    }

    loadProfile();
  }, [router]);

  async function saveProfile() {
    setSaving(true);
    setMessage("");
    setError("");

    const { error } = await supabase.auth.updateUser({
      data: { full_name: name.trim() },
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Profile updated successfully.");
    }

    setSaving(false);
  }

  async function changePassword() {
    const newPassword = window.prompt("Enter your new password (minimum 6 characters):");

    if (!newPassword) return;

    if (newPassword.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Password changed successfully.");
    }

    setSaving(false);
  }

  async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
      return;
    }

    router.replace("/auth");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        Loading settings...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-10">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => router.push("/organizer")}
          className="mb-7 flex items-center gap-2 text-sm font-semibold text-blue-600"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3 text-white">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Account Settings
            </h1>
            <p className="text-sm text-slate-500">
              Manage your VoteSure organizer account.
            </p>
          </div>
        </div>

        {message && (
          <div className="mb-5 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={18} /> {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <User className="text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Profile Information
            </h2>
          </div>

          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Full Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="mb-5 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          />

          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Email Address
          </label>
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-slate-100 px-4 py-3 text-slate-600">
            <Mail size={18} />
            <span className="text-sm">{email}</span>
          </div>

          <button
            onClick={saveProfile}
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </section>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <Lock className="text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Security
            </h2>
          </div>

          <p className="mb-5 text-sm text-slate-500">
            Update your account password.
          </p>

          <button
            onClick={changePassword}
            disabled={saving}
            className="rounded-xl border border-blue-200 px-5 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"
          >
            Change Password
          </button>
        </section>

        <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            <LogOut className="text-red-600" />
            <h2 className="text-lg font-bold text-slate-900">
              Sign Out
            </h2>
          </div>

          <p className="mb-5 text-sm text-slate-500">
            Sign out of your organizer account.
          </p>

          <button
            onClick={logout}
            className="rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </section>
      </div>
    </main>
  );
}
