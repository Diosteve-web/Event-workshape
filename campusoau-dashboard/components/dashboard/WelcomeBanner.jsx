import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import CampusLogo from "@/components/brand/CampusLogo";

export default function WelcomeBanner({ name, text, href, label }) {
  return (
    <section className="relative mb-6 min-h-[210px] overflow-hidden rounded-xl border border-violet-200/70 bg-[#28165c] text-white shadow-[0_10px_30px_rgba(76,29,149,.16)]">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/oau_gate_hero.jpg')" }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#1e1046]/95 via-[#2e1065]/78 to-transparent" aria-hidden="true" />
      <div className="relative z-10 max-w-xl p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-violet-200">CampusOAU Dashboard</p>
        <h2 className="mt-3 text-2xl font-extrabold sm:text-[30px]">Welcome to CampusOAU, {name}</h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-violet-100">{text}</p>
        <Link href={href} className={buttonClasses("gold", "md", "mt-5")}>{label}<ArrowRight className="h-4 w-4" aria-hidden /></Link>
      </div>
    </section>
  );
}
