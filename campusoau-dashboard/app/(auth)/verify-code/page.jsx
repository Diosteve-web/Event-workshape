"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, MailCheck } from "lucide-react";
import { authApi } from "@/lib/api";
import AuthFrame from "@/components/auth/AuthFrame";
import OtpInput from "@/components/auth/OtpInput";
import Button from "@/components/ui/Button";
import { Alert } from "@/components/ui/States";

function VerifyCodeForm() {
  const router = useRouter();
  const email = useSearchParams().get("email")?.trim().toLowerCase() || "";
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function verify(event) {
    event.preventDefault();
    setError("");
    if (!email || code.length !== 6) {
      setError(!email ? "Your signup email is missing. Please register again." : "Enter all 6 digits.");
      return;
    }

    setLoading(true);
    try {
      const result = await authApi.verifyEmail(email, code);
      router.replace(result.data.home);
      router.refresh();
    } catch (requestError) {
      setError(requestError.message || "Could not verify the code.");
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    setNotice("");
    setResending(true);
    try {
      const result = await authApi.resendVerification(email);
      setNotice(result.message || "If this account is awaiting verification, a new code has been sent.");
      setCooldown(60);
    } catch (requestError) {
      setError(requestError.message || "Could not send a new code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Email verification · Step 2 of 2"
      title="Verify your email"
      description="Enter the 6-digit code we sent to finish creating your organizer account."
    >
      <div className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}
        {notice && <Alert tone="success">{notice}</Alert>}
        <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600"><MailCheck className="h-5 w-5" aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Verification email sent to</p>
            <p className="truncate text-sm font-bold text-slate-900">{email || "Email unavailable"}</p>
          </div>
        </div>

        <form onSubmit={verify} className="space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-semibold text-slate-700">Security token</label>
              <span className="text-xs text-slate-500">Expires in 10 minutes</span>
            </div>
            <OtpInput value={code} onChange={(value) => setCode(value.replace(/\D/g, "").slice(0, 6))} disabled={loading} />
          </div>
          <Button type="submit" loading={loading} disabled={!email || code.length !== 6} className="w-full py-3">
            Verify code
          </Button>
        </form>

        <div className="flex flex-col items-center gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-500">Didn&apos;t receive the email? Check spam, or</p>
          <Button variant="ghost" loading={resending} disabled={!email || cooldown > 0} onClick={resend} className="text-indigo-600">
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend verification code"}
          </Button>
          <Link href="/register" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to registration
          </Link>
        </div>
      </div>
    </AuthFrame>
  );
}

export default function VerifyCodePage() {
  return (
    <Suspense fallback={<div className="min-h-screen animate-pulse bg-slate-50" />}>
      <VerifyCodeForm />
    </Suspense>
  );
}
