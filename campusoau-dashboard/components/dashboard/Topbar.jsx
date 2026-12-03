"use client";
import { LogOut, Menu } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/lib/constants";
import Avatar from "@/components/ui/Avatar";

export default function Topbar({ onMenu }) {
  const { user, role, logout } = useAuth();
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button onClick={onMenu} aria-label="Open menu" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu className="h-5 w-5" /></button>
      <p className="hidden text-sm font-semibold text-slate-500 lg:block">OAU Events · {ROLE_LABELS[role]} dashboard</p>
      <div className="flex items-center gap-3">
        <div className="hidden text-right leading-tight sm:block">
          <p className="text-sm font-bold text-slate-900">{user.fullname}</p>
          <p className="text-xs font-semibold text-indigo-600">{ROLE_LABELS[role]}</p>
        </div>
        <Avatar name={user.fullname} />
        <button onClick={logout} aria-label="Log out" title="Log out" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"><LogOut className="h-5 w-5" /></button>
      </div>
    </header>
  );
}
