"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, KeyRound, LockKeyhole } from "lucide-react";
import { authApi } from "@/lib/api";
import AuthFrame from "@/components/auth/AuthFrame";
import OtpInput from "@/components/auth/OtpInput";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";

const STEPS = ["Request code", "Verify code", "New password"];

function ResetPasswordForm() {
  const router = useRouter();
  const email = useSearchParams().get("email")?.trim().toLowerCase() || "";
  const [step, setStep] = useState(1);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function verifyCode(event) {
    event.preventDefault();
    setError("");
    if (!email) {
      setError("The email address is missing. Request a new reset code.");
      return;
    }
    if (code.length !== 6) {
      setError("Enter all 6 digits from the reset email.");
      return;
    }

    setLoading(true);
    try {
      await authApi.verifyPasswordResetCode(email, code);
      setStep(2);
    } catch (requestError) {
      setError(requestError.message || "The reset code could not be verified.");
    } finally {
      setLoading(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters for your new password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword(email, code, password);
      router.replace("/login?passwordReset=1");
      router.refresh();
    } catch (requestError) {
      setError(requestError.message || "Could not reset your password.");
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      eyebrow={`Account recovery · Step ${step + 1} of 3`}
      title={step === 1 ? "Verify your reset code" : "Choose a new password"}
      description={step === 1
        ? `Enter the 6-digit code sent to ${email || "your account email"}.`
        : "Your new password must be at least 8 characters long."}
    >
      <div className="space-y-6">
        <ol className="grid grid-cols-3 gap-2" aria-label="Password reset progress">
          {STEPS.map((label, index) => {
            const complete = index < step;
            const active = index === step;
            return (
              <li key={label} className="text-center">
                <span className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${complete ? "bg-emerald-500 text-white" : active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {complete ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
                </span>
                <span className={`mt-2 block text-[11px] font-semibold ${active ? "text-indigo-700" : "text-slate-400"}`}>{label}</span>
              </li>
            );
          })}
        </ol>

        {error && <Alert tone="error">{error}</Alert>}

        {step === 1 ? (
          <form onSubmit={verifyCode} className="space-y-5">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Reset code sent to</p>
              <p className="mt-1 truncate text-sm font-bold text-slate-900">{email || "Email unavailable"}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">6-digit security code</label>
              <OtpInput value={code} onChange={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))} disabled={loading} />
            </div>
            <Button type="submit" loading={loading} disabled={!email || code.length !== 6} icon={KeyRound} className="w-full py-3">
              Verify code
            </Button>
          </form>
        ) : (
          <form onSubmit={savePassword} className="space-y-4">
            <Input
              id="new-password"
              label="New password"
              type="password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              hint="At least 8 characters."
            />
            <Input
              id="confirm-password"
              label="Confirm new password"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
            <Button type="submit" loading={loading} icon={LockKeyhole} className="w-full py-3">
              Save new password
            </Button>
          </form>
        )}

        <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold">
          {step === 1 ? (
            <Link href="/forgot-password" className="text-slate-500 hover:text-indigo-600">
              Request another code
            </Link>
          ) : (
            <button type="button" onClick={() => setStep(1)} className="text-slate-500 hover:text-indigo-600">
              Use a different code
            </button>
          )}
          <Link href="/login" className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Sign in
          </Link>
        </div>
      </div>
    </AuthFrame>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-slate-50" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
