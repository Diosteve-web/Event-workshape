import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import CampusLogo from "@/components/brand/CampusLogo";

export default function WelcomeBanner({ name, text, href, label }) {
  return (
    <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#1e1046] via-[#3b167a] to-[#6d28d9] p-6 text-white shadow-[0_14px_42px_rgba(76,29,149,.24)] sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(196,181,253,.28),transparent_30%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-3 -top-4 opacity-[.14]" aria-hidden="true"><CampusLogo size={190} wordmark={false} /></div>
      <p className="relative text-xs font-bold uppercase tracking-[.18em] text-violet-200">Your campus, in one place</p>
      <h2 className="relative mt-3 text-2xl font-extrabold sm:text-3xl">Welcome to CampusOAU, {name}</h2>
      <p className="relative mt-2 max-w-xl text-sm leading-6 text-violet-100">{text}</p>
      <Link href={href} className={buttonClasses("gold", "md", "relative mt-5")}>{label}<ArrowRight className="h-4 w-4" aria-hidden /></Link>
    </section>
  );
}
