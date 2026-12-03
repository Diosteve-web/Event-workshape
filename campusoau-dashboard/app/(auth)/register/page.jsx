"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getRedirectResult, signInWithPopup, signInWithRedirect } from "firebase/auth";
import { authApi } from "@/lib/api";
import {
  canUsePopupFallback,
  clearPendingGoogleFlow,
  getFirebaseAuthErrorMessage,
  getGoogleAuth,
  readPendingGoogleFlow,
  savePendingGoogleFlow,
  shouldFallbackToPopup,
} from "@/lib/firebase-client";
import AuthFrame from "@/components/auth/AuthFrame";
import Button from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";

const ORGANIZATION_TYPES = [
  "Association / Faculty",
  "Department / Society",
  "Club / Group",
  "University staff",
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullname: "",
    matricNumber: "",
    email: "",
    organizationType: ORGANIZATION_TYPES[0],
    organizationName: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const redirectCheckedRef = useRef(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const completeGoogleSignup = useCallback(
    async (firebaseUser, organizationName, organizationType) => {
      const token = await firebaseUser.getIdToken();
      const response = await authApi.googleOrganizerSignup(
        token,
        organizationName.trim(),
        organizationType
      );
      router.replace(response.data.home);
      router.refresh();
    },
    [router]
  );

  // Run once on mount to complete any returning signInWithRedirect flow
  useEffect(() => {
    if (redirectCheckedRef.current) return;
    redirectCheckedRef.current = true;

    let active = true;
    const pendingFlow = readPendingGoogleFlow();
    if (pendingFlow?.mode === "organizer-signup") {
      setGoogleLoading(true);
      setForm((current) => ({
        ...current,
        organizationName: pendingFlow.organizationName || current.organizationName,
        organizationType: pendingFlow.organizationType || current.organizationType,
      }));
    }

    (async () => {
      try {
        const { auth } = getGoogleAuth();
        const result = await getRedirectResult(auth);
        if (!active || !result?.user) {
          if (active) setGoogleLoading(false);
          return;
        }

        const organizationName = pendingFlow?.organizationName?.trim() || "";
        const organizationType = pendingFlow?.organizationType || ORGANIZATION_TYPES[0];
        if (organizationName.length < 2) {
          setError("Enter your organization name before continuing with Google.");
          setGoogleLoading(false);
          return;
        }

        await completeGoogleSignup(result.user, organizationName, organizationType);
      } catch (requestError) {
        if (!active) return;
        const message = getFirebaseAuthErrorMessage(requestError);
        if (message) setError(message);
        setGoogleLoading(false);
      } finally {
        clearPendingGoogleFlow();
      }
    })();

    return () => {
      active = false;
    };
  }, [completeGoogleSignup]);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await authApi.register({
        fullname: form.fullname.trim(),
        matricNumber: form.matricNumber.trim().toUpperCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        organizationName: form.organizationName.trim(),
        description: form.organizationType,
      });
      router.push(`/verify-code?email=${encodeURIComponent(form.email.trim().toLowerCase())}`);
    } catch (requestError) {
      setError(requestError.message || "Could not create your account.");
      setLoading(false);
    }
  }

  async function onGoogleSignup() {
    setError("");
    const organizationName = form.organizationName.trim();
    const organizationType = form.organizationType;

    if (organizationName.length < 2) {
      setError("Enter your organization name before continuing with Google.");
      return;
    }

    setGoogleLoading(true);
    try {
      const { auth, googleProvider } = getGoogleAuth();
      savePendingGoogleFlow({
        mode: "organizer-signup",
        organizationName,
        organizationType,
      });

      try {
        // Primary flow: full-page redirect (no await before this call)
        await signInWithRedirect(auth, googleProvider);
        return;
      } catch (redirectError) {
        clearPendingGoogleFlow();
        if (canUsePopupFallback() && shouldFallbackToPopup(redirectError)) {
          const result = await signInWithPopup(auth, googleProvider);
          await completeGoogleSignup(result.user, organizationName, organizationType);
          return;
        }
        throw redirectError;
      }
    } catch (requestError) {
      clearPendingGoogleFlow();
      const message = getFirebaseAuthErrorMessage(requestError);
      if (message) setError(message);
      setGoogleLoading(false);
    }
  }

  return (
    <AuthFrame
      eyebrow="Organizer onboarding"
      title="Create your account"
      description="Register your campus organization to start managing OAU events."
      footer={<>Already have an account? <Link href="/login" className="ml-1 font-bold text-indigo-600 hover:underline">Sign in</Link></>}
    >
      <div className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-xs leading-5 text-indigo-900">
          <strong>Organizer access:</strong> your email must be verified before the organizer workspace opens.
          Admin accounts are created by an existing administrator, not through public signup.
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="organizationType"
            label="Organization type"
            required
            value={form.organizationType}
            onChange={(event) => update("organizationType", event.target.value)}
          >
            {ORGANIZATION_TYPES.map((type) => <option key={type}>{type}</option>)}
          </Select>
          <Input
            id="organizationName"
            label="Organization name"
            required
            value={form.organizationName}
            onChange={(event) => update("organizationName", event.target.value)}
            placeholder="Association, club, or department"
          />
        </div>

        <Button
          type="button"
          variant="secondary"
          loading={googleLoading}
          disabled={loading}
          onClick={onGoogleSignup}
          className="w-full border-slate-200 py-3"
        >
          <span aria-hidden="true" className="font-extrabold text-blue-600">G</span>
          {googleLoading ? "Redirecting to Google..." : "Sign up with Google"}
        </Button>

        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.14em] text-slate-400">
          <span className="h-px flex-1 bg-slate-200" />
          Or register with university details
          <span className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            id="fullname"
            label="Full name"
            required
            autoComplete="name"
            value={form.fullname}
            onChange={(event) => update("fullname", event.target.value)}
            placeholder="Your full name"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="matricNumber"
              label="Matric number"
              required
              autoComplete="username"
              value={form.matricNumber}
              onChange={(event) => update("matricNumber", event.target.value)}
              placeholder="EES/20/001"
              hint="Examples: EES/20/001 or CSC/2019/142"
            />
            <Input
              id="email"
              label="Official email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="you@oauife.edu.ng"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="password"
              label="Password"
              type="password"
              required
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => update("password", event.target.value)}
              hint="At least 8 characters."
            />
            <Input
              id="confirmPassword"
              label="Confirm password"
              type="password"
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(event) => update("confirmPassword", event.target.value)}
            />
          </div>
          <Button type="submit" loading={loading} disabled={googleLoading} className="w-full py-3 shadow-lg shadow-indigo-200">
            Create organizer account
          </Button>
          <p className="text-center text-xs leading-5 text-slate-400">
            We use your email for a one-time verification code. Your password is stored by the CampusOAU backend.
          </p>
        </form>
      </div>
    </AuthFrame>
  );
}
