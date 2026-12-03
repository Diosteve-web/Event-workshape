import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";

export default function WelcomeBanner({ name, text, href, label }) {
  return (
    <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-indigo-600 p-6 text-white shadow-card sm:p-8">
      <GraduationCap aria-hidden className="absolute -right-6 -top-6 h-48 w-48 text-white/10" />
      <h2 className="text-2xl font-extrabold sm:text-3xl">Welcome back, {name}! 👋</h2>
      <p className="mt-2 max-w-md text-sm text-indigo-100">{text}</p>
      <Link href={href} className={buttonClasses("gold", "md", "mt-5")}>{label}</Link>
    </section>
  );
}
