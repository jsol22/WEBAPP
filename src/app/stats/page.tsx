"use client";

import { useMemo } from "react";
import { useFinance } from "@/lib/store";
import { formatMoney, monthKey } from "@/lib/currencies";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function StatsPage() {
  const { data, month, spentByCategory, monthIncome, monthExpenses } =
    useFinance();

  const donut = useMemo(
    () =>
      data.categories
        .map((c) => ({
          name: c.name,
          value: spentByCategory[c.id] ?? 0,
          color: c.color,
          icon: c.icon,
        }))
        .filter((d) => d.value > 0)
        .sort((a, b) => b.value - a.value),
    [data.categories, spentByCategory]
  );

  const last6 = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    const out: { label: string; ingresos: number; gastos: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(y, m - 1 - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const tx = data.transactions.filter((t) => monthKey(t.date) === key);
      out.push({
        label: d.toLocaleDateString("es-ES", { month: "short" }),
        ingresos: tx
          .filter((t) => t.type === "ingreso")
          .reduce((s, t) => s + t.amount, 0),
        gastos: tx
          .filter((t) => t.type === "gasto")
          .reduce((s, t) => s + t.amount, 0),
      });
    }
    return out;
  }, [data.transactions, month]);

  const top = donut[0];

  return (
    <main className="flex flex-1 flex-col gap-4 pt-6">
      <h1 className="text-xl font-bold">Estadísticas</h1>

      <div className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="font-semibold">Este mes</p>
        <p className="text-sm text-slate-500">
          Ingresos {formatMoney(monthIncome)} · Gastos{" "}
          {formatMoney(monthExpenses)}
        </p>
        {top ? (
          <p className="mt-1 text-sm">
            Donde más gastas: {top.icon} <b>{top.name}</b> (
            {formatMoney(top.value)})
          </p>
        ) : (
          <p className="mt-1 text-sm text-slate-500">
            Aún no hay gastos este mes.
          </p>
        )}
      </div>

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="mb-2 font-semibold">Gasto por categoría</p>
        {donut.length === 0 ? (
          <p className="text-sm text-slate-500">Sin datos.</p>
        ) : (
          <>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donut}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {donut.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => formatMoney(Number(v ?? 0))}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="mt-2 space-y-1">
              {donut.map((d) => (
                <li
                  key={d.name}
                  className="flex items-center justify-between text-sm"
                >
                  <span>
                    <i
                      className="mr-2 inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: d.color }}
                    />
                    {d.icon} {d.name}
                  </span>
                  <b>{formatMoney(d.value)}</b>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="mb-2 font-semibold">Últimos 6 meses</p>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last6} barGap={3}>
              <XAxis dataKey="label" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} width={40} />
              <Tooltip
                formatter={(v) => formatMoney(Number(v ?? 0))}
              />
              <Bar dataKey="ingresos" fill="#6AA99E" radius={[6, 6, 0, 0]} />
              <Bar dataKey="gastos" fill="#E07856" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          <span className="text-[#4E857C]">■</span> Ingresos ·{" "}
          <span className="text-[#E07856]">■</span> Gastos
        </p>
      </section>
    </main>
  );
}
