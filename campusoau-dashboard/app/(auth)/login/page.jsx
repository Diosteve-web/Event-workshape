"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithPopup } from "firebase/auth";
import { Eye, EyeOff } from "lucide-react";
import { authApi } from "@/lib/api";
import { getGoogleAuth } from "@/lib/firebase-client";
import { fieldErrors } from "@/lib/format";
import AuthFrame from "@/components/auth/AuthFrame";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Alert } from "@/components/ui/States";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const expired = searchParams.get("expired");
  const passwordReset = searchParams.get("passwordReset");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});
  const [studentDenied, setStudentDenied] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    setErrors({});
    setStudentDenied(false);
    if (!identifier.trim() || !password) {
      setErrors({
        ...(identifier.trim() ? {} : { identifier: "Enter your email or matric number." }),
        ...(password ? {} : { password: "Enter your password." }),
      });
      return;
    }

    setLoading(true);
    try {
      const result = await authApi.login(identifier.trim(), password);
      router.replace(result.data.home);
      router.refresh();
    } catch (requestError) {
      if (requestError.status === 403 && requestError.data?.role === "student") setStudentDenied(true);
      else {
        setError(requestError.message);
        setErrors(fieldErrors(requestError.errors));
      }
      setLoading(false);
    }
  }

  async function onGoogleSignIn() {
    setError("");
    setStudentDenied(false);
    setGoogleLoading(true);
    try {
      const { auth, googleProvider } = getGoogleAuth();
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      const response = await authApi.googleLogin(token);
      router.replace(response.data.home);
      router.refresh();
    } catch (requestError) {
      if (requestError.status === 403 && requestError.data?.role === "student") setStudentDenied(true);
      else if (requestError.code !== "auth/popup-closed-by-user") {
        setError(requestError.message || "Google sign-in failed. Please try again.");
      }
      setGoogleLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {expired && !error && <Alert tone="info">Your session ended. Please sign in again.</Alert>}
      {passwordReset && <Alert tone="success">Your password has been updated. Sign in with your new password.</Alert>}
      {studentDenied && (
        <Alert tone="error">
          This dashboard is for organizers and admins. Student accounts can use the CampusOAU mobile app.
        </Alert>
      )}
      {error && <Alert tone="error">{error}</Alert>}

      <Button
        type="button"
        variant="secondary"
        loading={googleLoading}
        disabled={loading}
        onClick={onGoogleSignIn}
        className="w-full border-slate-200 py-3"
      >
        <span aria-hidden="true" className="font-extrabold text-blue-600">G</span>
        Continue with Google
      </Button>

      <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.14em] text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        Or continue with credentials
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Input
          id="identifier"
          label="Email or matric number"
          autoComplete="username"
          required
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          error={errors.identifier}
          placeholder="name@oauife.edu.ng or EES/20/001"
        />
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label htmlFor="password" className="text-sm font-semibold text-slate-700">
              Password <span className="text-red-500">*</span>
            </label>
            <Link href="/forgot-password" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "password-error" : undefined}
              placeholder="Enter your password"
              className={`w-full rounded-xl border bg-white px-3.5 py-3 pr-12 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 ${errors.password ? "border-red-400" : "border-slate-200"}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p id="password-error" role="alert" className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>}
        </div>
        <Button type="submit" loading={loading} disabled={googleLoading} className="w-full py-3 shadow-lg shadow-indigo-200">
          Sign in to dashboard
        </Button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthFrame
      eyebrow="Welcome back"
      title="Sign in to your account"
      description="Organizers and administrators use the same secure login."
      footer={<>Don&apos;t have an organizer account? <Link href="/register" className="ml-1 font-bold text-indigo-600 hover:underline">Sign up for access</Link></>}
    >
      <Suspense fallback={<div className="h-72 animate-pulse rounded-2xl bg-slate-100" />}>
        <LoginForm />
      </Suspense>
      <p className="mt-5 text-center text-xs leading-5 text-slate-400">
        Admin accounts are provisioned by an existing administrator; public signup cannot create admin access.
      </p>
    </AuthFrame>
  );
}
