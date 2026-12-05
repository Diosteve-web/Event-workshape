import Link from "next/link";
import { CalendarDays, ShieldCheck, Sparkles } from "lucide-react";
import CampusLogo from "@/components/brand/CampusLogo";

const highlights = [
  { icon: ShieldCheck, text: "A trusted space for campus organizers" },
  { icon: Sparkles, text: "Helpful tools for planning campus life" },
];

export default function AuthFrame({ eyebrow, title, description, children, footer }) {
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_10%_10%,rgba(196,181,253,.36),transparent_35%),linear-gradient(135deg,#f5f0ff,#ede9fe_52%,#e0e7ff)] lg:grid lg:grid-cols-2">
      <aside className="relative hidden min-h-screen flex-col overflow-hidden bg-gradient-to-br from-[#1e1046] via-[#3b167a] to-[#6d28d9] px-10 py-9 text-white lg:flex xl:px-16 xl:py-12">
        <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(196,181,253,.52),transparent_34%),radial-gradient(circle_at_85%_82%,rgba(250,204,21,.14),transparent_35%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.025)_1px,transparent_1px)] bg-[size:32px_32px]" />
        </div>
        <Link href="/login" className="relative w-fit">
          <CampusLogo light size={46} />
          <span className="ml-[58px] block text-[10px] font-semibold uppercase tracking-[.18em] text-violet-200">Campus events, together</span>
        </Link>

        <div className="relative my-auto max-w-xl py-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-violet-100">
            <span className="h-1.5 w-1.5 rounded-full bg-[#facc15]" /> Made for campus life
          </span>
          <h1 className="mt-7 text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-5xl">
            Discover, plan,
            <br />
            and manage
            <br />
            campus life.
          </h1>
          <div className="mt-6 h-1 w-20 rounded-full bg-[#facc15]" />
          <p className="mt-6 max-w-lg text-base leading-7 text-violet-100">
            A friendly workspace to bring student organizations, events, and the OAU community together.
          </p>
          <div className="mt-9 grid gap-3 sm:grid-cols-2">
            {highlights.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.08] p-4 text-sm font-medium text-violet-100 backdrop-blur">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#facc15]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                {text}
              </div>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute -bottom-4 right-0 opacity-[.12]" aria-hidden="true">
          <svg viewBox="0 0 440 250" className="w-[min(42vw,440px)] text-white" fill="none">
            <path d="M14 230h412M48 230V98h344v132M76 98 220 22 364 98M154 230v-60a66 66 0 0 1 132 0v60M93 125h254M93 149h54m146 0h54" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="relative flex items-center justify-between gap-4 text-xs text-violet-200">
          <span>Obafemi Awolowo University · Ile-Ife</span>
          <span className="hidden italic text-violet-300 xl:inline">For campus life and connection</span>
        </div>
        <CalendarDays className="pointer-events-none absolute right-10 top-1/3 h-24 w-24 text-white/[.045]" aria-hidden="true" />
      </aside>

      <section className="flex min-h-screen items-center justify-center px-5 py-9 sm:px-10 lg:px-12 xl:px-20">
        <div className="w-full max-w-xl">
          <Link href="/login" className="mb-9 flex w-fit items-center gap-2.5 lg:hidden">
            <CampusLogo size={40} />
          </Link>

          <div className="mb-7">
            {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.16em] text-indigo-600">{eyebrow}</p>}
            <h2 className="text-3xl font-extrabold tracking-tight text-[#110d24] sm:text-[2rem]">{title}</h2>
            {description && <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>}
          </div>

          <div className="rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_8px_32px_rgba(109,40,217,0.10)] backdrop-blur-xl sm:p-8">
            {children}
          </div>

          {footer && (
            <div className="mt-5 rounded-2xl border border-white/80 bg-white/55 px-4 py-3.5 text-center text-sm text-slate-600 backdrop-blur">
              {footer}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-violet-200/70 pt-4 text-xs text-slate-400">
            <span>© CampusOAU</span>
            <span>Obafemi Awolowo University</span>
          </div>
        </div>
      </section>
    </main>
  );
}
