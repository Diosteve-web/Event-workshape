"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { authApi } from "@/lib/api";
import AuthFrame from "@/components/auth/AuthFrame";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authApi.requestPasswordReset(email.trim().toLowerCase());
      router.push(`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (requestError) {
      setError(requestError.message || "Could not request a password reset.");
      setLoading(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Account recovery · Step 1 of 3"
      title="Reset your password"
      description="Enter the email linked to your CampusOAU account. We’ll send a one-time reset code."
    >
      <div className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}
        <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
          The code expires after 10 minutes. For your security, we won&apos;t disclose whether an email is registered.
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            id="email"
            label="Account email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@oauife.edu.ng"
          />
          <Button type="submit" loading={loading} icon={Mail} className="w-full py-3">
            Send 6-digit code
          </Button>
        </form>
        <Link href="/login" className="mx-auto flex w-fit items-center gap-1 text-sm font-semibold text-slate-500 hover:text-indigo-600">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Return to sign in
        </Link>
      </div>
    </AuthFrame>
  );
}
