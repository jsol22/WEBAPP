"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartPie, Home, PlusCircle, Settings } from "lucide-react";

const ITEMS = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/anadir", label: "Añadir", icon: PlusCircle, fab: true },
  { href: "/stats", label: "Stats", icon: ChartPie },
  { href: "/ajustes", label: "Ajustes", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-black/5 bg-white/90 backdrop-blur dark:bg-[#182229]/90">
      <div className="pb-safe mx-auto grid max-w-md grid-cols-4 px-2 pt-1">
        {ITEMS.map((it) => {
          const active =
            it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-medium transition ${
                active
                  ? "text-[#4E857C] dark:text-[#8FCCBF]"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span
                className={
                  it.fab
                    ? "flex h-11 w-11 items-center justify-center rounded-full bg-[#6AA99E] text-white shadow-lg shadow-[#6AA99E]/30"
                    : "flex h-7 items-center"
                }
              >
                <Icon size={it.fab ? 26 : 22} strokeWidth={2} />
              </span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
