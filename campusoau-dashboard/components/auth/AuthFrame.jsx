import Link from "next/link";
import { GraduationCap, ShieldCheck, Sparkles } from "lucide-react";

const highlights = [
  { icon: ShieldCheck, text: "Verified access for campus organizers" },
  { icon: Sparkles, text: "Plan events and bring OAU together" },
];

export default function AuthFrame({ eyebrow, title, description, children, footer }) {
  return (
    <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">
      <aside className="relative hidden min-h-screen flex-col overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-800 px-10 py-9 text-white lg:flex xl:px-16 xl:py-12">
        <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(99,102,241,.52),transparent_34%),radial-gradient(circle_at_85%_82%,rgba(251,191,36,.12),transparent_35%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.025)_1px,transparent_1px)] bg-[size:32px_32px]" />
        </div>
        <Link href="/login" className="relative flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-400 text-navy-900">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-extrabold">Campus<span className="text-gold-400">OAU</span></span>
            <span className="block text-[10px] font-semibold uppercase tracking-[.18em] text-indigo-200">Event governance portal</span>
          </span>
        </Link>

        <div className="relative my-auto max-w-xl py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/25 bg-gold-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-gold-300">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400" /> Official university portal
          </span>
          <h1 className="mt-7 text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-5xl">
            OAU Events
            <br />
            Governance &amp;
            <br />
            Management
          </h1>
          <div className="mt-6 h-1 w-20 rounded-full bg-gold-400" />
          <p className="mt-6 max-w-lg text-base leading-7 text-indigo-100">
            Discover, plan, and manage campus gatherings with a workspace built for OAU organizers and administrators.
          </p>
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {highlights.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.06] p-4 text-sm font-medium text-indigo-100">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gold-300">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-4 text-xs text-indigo-200">
          <span>Obafemi Awolowo University · Ile-Ife</span>
          <span className="hidden italic text-indigo-300 xl:inline">&ldquo;For Learning and Culture&rdquo;</span>
        </div>
        <div className="pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 rounded-full border-[42px] border-white/[.035]" aria-hidden="true" />
      </aside>

      <section className="flex min-h-screen items-center justify-center px-5 py-9 sm:px-10 lg:px-12 xl:px-20">
        <div className="w-full max-w-lg">
          <Link href="/login" className="mb-9 flex w-fit items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-400 text-navy-900">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-extrabold text-navy-900">Campus<span className="text-indigo-600">OAU</span></span>
          </Link>

          <div className="mb-7">
            {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-indigo-600">{eyebrow}</p>}
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-[2rem]">{title}</h2>
            {description && <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>}
          </div>

          {children}

          {footer && (
            <div className="mt-7 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3.5 text-center text-sm text-slate-600">
              {footer}
            </div>
          )}

          <div className="mt-10 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-400">
            <span>© CampusOAU Governance Portal</span>
            <span>Obafemi Awolowo University</span>
          </div>
        </div>
      </section>
    </main>
  );
}
