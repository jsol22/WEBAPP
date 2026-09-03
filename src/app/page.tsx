"use client";

import { useFinance } from "@/lib/store";
import { currencySymbol, formatMoney, monthLabelEs } from "@/lib/currencies";
import Link from "next/link";
import { BellRing, Plus, Wallet } from "lucide-react";

function MonthSwitcher() {
  const { month, setMonth } = useFinance();
  const shift = (delta: number) => {
    const [y, m] = month.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setMonth(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    );
  };
  return (
    <div className="flex items-center justify-between">
      <button
        onClick={() => shift(-1)}
        className="rounded-full bg-white px-3 py-1.5 text-sm shadow-sm dark:bg-[#182229]"
        aria-label="Mes anterior"
      >
        ‹
      </button>
      <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300">
        {monthLabelEs(month)}
      </h2>
      <button
        onClick={() => shift(1)}
        className="rounded-full bg-white px-3 py-1.5 text-sm shadow-sm dark:bg-[#182229]"
        aria-label="Mes siguiente"
      >
        ›
      </button>
    </div>
  );
}

export default function HomePage() {
  const {
    data,
    monthIncome,
    monthExpenses,
    monthBalance,
    spentByCategory,
    balanceByAccount,
  } = useFinance();

  const empty = data.accounts.length === 0 && data.transactions.length === 0;

  // Avisos de presupuesto
  const alerts = data.categories
    .filter((c) => c.budget > 0)
    .map((c) => {
      const spent = spentByCategory[c.id] ?? 0;
      const pct = c.budget === 0 ? 0 : (spent / c.budget) * 100;
      return { cat: c, spent, pct };
    })
    .filter((a) => a.pct >= 80)
    .sort((a, b) => b.pct - a.pct);

  // Totales por divisa (multicuenta con divisa elegible)
  const byCurrency: Record<string, number> = {};
  for (const a of data.accounts) {
    byCurrency[a.currency] =
      (byCurrency[a.currency] ?? 0) + (balanceByAccount[a.id] ?? 0);
  }

  const recent = [...data.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 8);

  const catName = (id: string | null) =>
    data.categories.find((c) => c.id === id)?.name ?? "Sin categoría";
  const catIcon = (id: string | null) =>
    data.categories.find((c) => c.id === id)?.icon ?? "◻️";

  if (empty) {
    return (
      <main className="flex flex-1 flex-col gap-4 pt-6">
        <h1 className="text-2xl font-bold tracking-tight">Finanzas</h1>
        <p className="text-slate-600 dark:text-slate-300">
          Tu espacio tranquilo para ver en qué se va el dinero.
        </p>
        <div className="rounded-3xl bg-white p-5 shadow-sm dark:bg-[#182229]">
          <p className="font-semibold">Empieza en 2 pasos</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>Crea una cuenta (ej. Banco · EUR) en Ajustes.</li>
            <li>Añade tu primer gasto o ingreso con el botón ＋.</li>
          </ol>
          <div className="mt-4 flex gap-2">
            <Link
              href="/ajustes"
              className="flex-1 rounded-2xl bg-[#6AA99E] px-4 py-3 text-center text-sm font-semibold text-white"
            >
              Crear cuenta
            </Link>
            <Link
              href="/anadir"
              className="flex-1 rounded-2xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
            >
              Añadir movimiento
            </Link>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Tus datos se guardan solo en este móvil. Nada sale a internet.
        </p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col gap-4 pt-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">Balance total</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {Object.entries(byCurrency).map(([cur, val]) => (
              <p key={cur} className="text-3xl font-bold tracking-tight">
                {formatMoney(val, cur)}
              </p>
            ))}
          </div>
        </div>
        <Link
          href="/anadir"
          className="flex items-center gap-1 rounded-full bg-[#6AA99E] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#6AA99E]/30"
        >
          <Plus size={16} /> Añadir
        </Link>
      </div>

      <MonthSwitcher />

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-white p-3 shadow-sm dark:bg-[#182229]">
          <p className="text-[11px] text-slate-500">Ingresos</p>
          <p className="text-sm font-bold text-emerald-600">
            +{formatMoney(monthIncome)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-3 shadow-sm dark:bg-[#182229]">
          <p className="text-[11px] text-slate-500">Gastos</p>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
            −{formatMoney(monthExpenses)}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-3 shadow-sm dark:bg-[#182229]">
          <p className="text-[11px] text-slate-500">Ahorro</p>
          <p
            className={`text-sm font-bold ${monthBalance >= 0 ? "text-[#4E857C]" : "text-[#E07856]"}`}
          >
            {formatMoney(monthBalance)}
          </p>
        </div>
      </div>

      {alerts.length > 0 && (
        <section className="rounded-3xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
          <div className="flex items-center gap-2 font-semibold text-amber-900 dark:text-amber-200">
            <BellRing size={18} />
            {alerts.some((a) => a.pct >= 100)
              ? "Llevas gastado mucho este mes"
              : "Ojo con estos presupuestos"}
          </div>
          <ul className="mt-2 space-y-2">
            {alerts.map(({ cat, spent, pct }) => (
              <li key={cat.id}>
                <div className="flex justify-between text-sm">
                  <span>
                    {cat.icon} {cat.name}
                  </span>
                  <span className="font-semibold">
                    {formatMoney(spent)} / {formatMoney(cat.budget)} ·{" "}
                    {Math.round(pct)}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-amber-200/60 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full ${pct >= 100 ? "bg-[#E07856]" : "bg-[#E0A458]"}`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <div className="mb-2 flex items-center gap-2 font-semibold">
          <Wallet size={18} /> Cuentas
        </div>
        <ul className="divide-y divide-slate-100 dark:divide-white/5">
          {data.accounts.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">{a.name}</p>
                <p className="text-xs text-slate-500">
                  {a.type} · {a.currency} ({currencySymbol(a.currency)})
                </p>
              </div>
              <p className="font-bold">
                {formatMoney(balanceByAccount[a.id] ?? 0, a.currency)}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="mb-2 font-semibold">Últimos movimientos</p>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-500">
            Aún no hay movimientos este mes.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-white/5">
            {recent.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-lg dark:bg-white/10">
                  {t.type === "ingreso" ? "💰" : catIcon(t.categoryId)}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {t.type === "ingreso"
                      ? t.note || "Ingreso"
                      : catName(t.categoryId)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.date}
                    {t.note && t.type !== "ingreso" ? ` · ${t.note}` : ""}
                  </p>
                </div>
                <p
                  className={`font-bold ${t.type === "ingreso" ? "text-emerald-600" : ""}`}
                >
                  {t.type === "ingreso" ? "+" : "−"}
                  {formatMoney(t.amount)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
