
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  Users,
  Vote,
} from "lucide-react";

type AccountRole = "organizer" | "voter";

export default function AuthPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [accountRole, setAccountRole] = useState<AccountRole>("voter");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      if (isLogin) {
        const { data, error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
          });

        if (loginError) throw loginError;
        if (!data.user) throw new Error("Could not identify your account.");

        // Read the protected role from the profiles table.
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("user_id", data.user.id)
          .single();

        if (profileError || !profile) {
          await supabase.auth.signOut();
          throw new Error(
            "Your account role was not found. Please contact the administrator."
          );
        }

        setMessage("Login successful! Redirecting...");

        if (profile.role === "organizer") {
          router.replace("/organizer");
        } else if (profile.role === "voter") {
          router.replace("/voter");
        } else {
          await supabase.auth.signOut();
          throw new Error("Invalid account role.");
        }

        router.refresh();
      } else {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              role: accountRole,
            },
          },
        });

        if (signupError) throw signupError;

        if (data.session && data.user) {
          setMessage("Account created successfully! Redirecting...");

          if (accountRole === "organizer") {
            router.replace("/organizer");
          } else {
            router.replace("/voter");
          }

          router.refresh();
        } else {
          setMessage(
            "Account created! Please check your email and confirm your account before logging in."
          );
          setIsLogin(true);
        }
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 mb-8"
        >
          <div className="bg-blue-600 text-white p-2.5 rounded-xl">
            <ShieldCheck size={27} />
          </div>

          <span className="text-2xl font-bold text-slate-900">
            Vote<span className="text-blue-600">Sure</span>
          </span>
        </Link>

        <div className="bg-white border border-slate-200 shadow-xl shadow-blue-100/50 rounded-3xl p-8">
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center bg-blue-50 text-blue-600 p-3 rounded-2xl mb-4">
              <ShieldCheck size={30} />
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>

            <p className="text-sm text-slate-500 mt-2">
              {isLogin
                ? "Sign in to access your VoteSure dashboard."
                : "Choose your account type and get started."}
            </p>
          </div>

          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError("");
                setMessage("");
              }}
              className={`py-2.5 rounded-lg text-sm font-semibold transition ${
                isLogin
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError("");
                setMessage("");
              }}
              className={`py-2.5 rounded-lg text-sm font-semibold transition ${
                !isLogin
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Choose Account Type
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAccountRole("organizer")}
                      className={`rounded-xl border-2 p-4 text-left transition ${
                        accountRole === "organizer"
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 text-slate-600 hover:border-blue-300"
                      }`}
                    >
                      <Users size={23} className="mb-2" />
                      <span className="block font-bold text-sm">
                        Organizer
                      </span>
                      <span className="block text-xs mt-1">
                        Manage elections
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAccountRole("voter")}
                      className={`rounded-xl border-2 p-4 text-left transition ${
                        accountRole === "voter"
                          ? "border-blue-600 bg-blue-50 text-blue-700"
                          : "border-slate-200 text-slate-600 hover:border-blue-300"
                      }`}
                    >
                      <Vote size={23} className="mb-2" />
                      <span className="block font-bold text-sm">
                        Voter
                      </span>
                      <span className="block text-xs mt-1">
                        Participate in elections
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter at least 6 characters"
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-800"
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-3">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-blue-200"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Please wait...
                </>
              ) : (
                <>
                  {isLogin
                    ? "Sign In"
                    : `Create ${accountRole === "organizer" ? "Organizer" : "Voter"} Account`}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 mt-6">
            Protected by VoteSure authentication.
          </p>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          <Link href="/" className="text-blue-600 hover:underline">
            Back to homepage
          </Link>
        </p>
      </div>
    </main>
  );
}
