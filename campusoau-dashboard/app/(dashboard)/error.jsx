"use client";
import { ErrorState } from "@/components/ui/States";

export default function DashboardError({ error, reset }) {
  return <ErrorState error={{ message: error?.message || "Something went wrong." }} onRetry={reset} />;
}
