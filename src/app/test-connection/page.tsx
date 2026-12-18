
"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

export default function TestConnection() {
  const [status, setStatus] = useState("Checking Supabase connection...");
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  const checkConnection = useCallback(async () => {
    setLoading(true);
    setSuccess(false);
    setStatus("Connecting to Supabase...");

    try {
      // Test Supabase connection using a simple database query.
      const { error } = await supabase
        .from("connection_test")
        .select("*")
        .limit(1);

      // A missing table means Supabase responded successfully.
      if (error && error.code !== "42P01") {
        throw error;
      }

      setSuccess(true);

      setStatus(
        error
          ? "Supabase is connected! The connection_test table has not been created yet."
          : "Supabase connected successfully!"
      );
    } catch (error: unknown) {
      console.error("SUPABASE CONNECTION ERROR:", error);

      setSuccess(false);

      let errorMessage = "An unknown error occurred.";

      if (typeof error === "object" && error !== null) {
        const details = error as {
          message?: string;
          code?: string;
          details?: string;
          hint?: string;
        };

        errorMessage = [
          details.message || "Connection failed.",
          details.code ? `Code: ${details.code}` : "",
          details.details || "",
          details.hint || "",
        ]
          .filter(Boolean)
          .join(" | ");
      } else {
        errorMessage = String(error);
      }

      setStatus(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-5">

      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl shadow-blue-100/60 md:p-10">

        {/* Logo */}
        <div className="mb-9 flex items-center justify-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3 text-white shadow-lg shadow-blue-200">
            <ShieldCheck size={30} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-[#172554]">
              VoteSure
            </h1>
            <p className="text-xs font-medium tracking-wider text-slate-500">
              SECURE ELECTION PLATFORM
            </p>
          </div>
        </div>

        {/* Status Icon */}
        <div className="flex justify-center">
          <div
            className={`flex h-20 w-20 items-center justify-center rounded-3xl ${
              loading
                ? "bg-blue-50 text-blue-600"
                : success
                ? "bg-green-50 text-green-600"
                : "bg-red-50 text-red-500"
            }`}
          >
            {loading ? (
              <Loader2 size={42} className="animate-spin" />
            ) : success ? (
              <ShieldCheck size={42} />
            ) : (
              <AlertCircle size={42} />
            )}
          </div>
        </div>

        {/* Heading */}
        <div className="mt-7 text-center">
          <h2 className="text-2xl font-extrabold text-[#172554]">
            Database Connection
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-500">
            Checking communication between your VoteSure application
            and Supabase database.
          </p>
        </div>

        {/* Connection Status */}
        <div
          className={`mt-7 rounded-2xl border p-5 ${
            loading
              ? "border-blue-100 bg-blue-50"
              : success
              ? "border-green-100 bg-green-50"
              : "border-red-100 bg-red-50"
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                loading
                  ? "animate-pulse bg-blue-500"
                  : success
                  ? "bg-green-500"
                  : "bg-red-500"
              }`}
            />

            <h3
              className={`text-sm font-bold ${
                loading
                  ? "text-blue-700"
                  : success
                  ? "text-green-700"
                  : "text-red-700"
              }`}
            >
              {loading
                ? "Connecting..."
                : success
                ? "Connection Successful"
                : "Connection Failed"}
            </h3>
          </div>

          <p
            className={`mt-3 break-words text-sm leading-7 ${
              loading
                ? "text-blue-700"
                : success
                ? "text-green-700"
                : "text-red-700"
            }`}
          >
            {status}
          </p>
        </div>

        {/* Retry Button */}
        <button
          onClick={checkConnection}
          disabled={loading}
          className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={19} className="animate-spin" />
          ) : (
            <RefreshCw size={19} />
          )}

          {loading ? "Checking Connection..." : "Retry Connection"}
        </button>

        {/* Back Home */}
        <a
          href="/"
          className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Homepage
        </a>

        {/* Footer */}
        <div className="mt-8 border-t border-slate-100 pt-6 text-center">
          <p className="text-xs text-slate-400">
            VoteSure © 2026 · Secure Elections · Verifiable Results
          </p>
        </div>

      </div>
    </main>
  );
}
