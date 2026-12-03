import { initials } from "@/lib/format";

export default function Avatar({ name, size = "md" }) {
  const s = size === "sm" ? "h-8 w-8 text-xs" : size === "lg" ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm";
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 ${s}`}>
      {initials(name)}
    </span>
  );
}
