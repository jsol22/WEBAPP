"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFinance } from "@/lib/store";
import { formatMoney, todayISO } from "@/lib/currencies";
import Link from "next/link";

export default function AnadirPage() {
  const { data } = useFinance();
  const { addTransaction } = useFinance();
  const router = useRouter();
  const [type, setType] = useState<"gasto" | "ingreso">("gasto");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [accountId, setAccountId] = useState(data.accounts[0]?.id ?? "");
  const [categoryId, setCategoryId] = useState<string>("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  if (data.accounts.length === 0) {
    return (
      <main className="flex flex-1 flex-col gap-3 pt-6">
        <h1 className="text-xl font-bold">Añadir movimiento</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Primero crea una cuenta para guardar el movimiento.
        </p>
        <Link
          href="/ajustes"
          className="rounded-2xl bg-[#6AA99E] px-4 py-3 text-center text-sm font-semibold text-white"
        >
          Ir a Ajustes y crear cuenta
        </Link>
      </main>
    );
  }

  const validAccount = data.accounts.find((a) => a.id === accountId)
    ? accountId
    : data.accounts[0].id;

  const save = () => {
    const value = Number(String(amount).replace(",", "."));
    if (!value || value <= 0) {
      setError("Escribe una cantidad válida mayor que 0.");
      return;
    }
    if (!date) {
      setError("Elige una fecha.");
      return;
    }
    addTransaction({
      type,
      amount: Math.round(value * 100) / 100,
      date,
      accountId: validAccount,
      categoryId: type === "gasto" ? categoryId || null : null,
      note: note.trim(),
    });
    router.push("/");
  };

  return (
    <main className="flex flex-1 flex-col gap-4 pt-6">
      <h1 className="text-xl font-bold">Añadir movimiento</h1>

      <div className="grid grid-cols-2 gap-2 rounded-3xl bg-white p-2 shadow-sm dark:bg-[#182229]">
        {(["gasto", "ingreso"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setType(t)}
            className={`rounded-2xl py-3 text-sm font-bold capitalize transition ${
              type === t
                ? t === "gasto"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "bg-[#6AA99E] text-white"
                : "text-slate-500"
            }`}
          >
            {t === "gasto" ? "− Gasto" : "+ Ingreso"}
          </button>
        ))}
      </div>

      <label className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <span className="text-xs font-medium text-slate-500">Cantidad</span>
        <input
          inputMode="decimal"
          placeholder="0,00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 w-full bg-transparent text-4xl font-bold tracking-tight outline-none placeholder:text-slate-300"
        />
        {amount && Number(amount.replace(",", ".")) > 0 && (
          <span className="text-sm text-slate-500">
            = {formatMoney(Number(amount.replace(",", ".")))}
          </span>
        )}
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="rounded-2xl bg-white p-3 shadow-sm dark:bg-[#182229]">
          <span className="text-xs text-slate-500">Fecha</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full bg-transparent text-sm font-semibold outline-none"
          />
        </label>
        <label className="rounded-2xl bg-white p-3 shadow-sm dark:bg-[#182229]">
          <span className="text-xs text-slate-500">Cuenta</span>
          <select
            value={validAccount}
            onChange={(e) => setAccountId(e.target.value)}
            className="mt-1 w-full bg-transparent text-sm font-semibold outline-none"
          >
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} · {a.currency}
              </option>
            ))}
          </select>
        </label>
      </div>

      {type === "gasto" && (
        <div className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
          <p className="mb-2 text-xs font-medium text-slate-500">Categoría</p>
          {data.categories.length === 0 ? (
            <p className="text-sm text-slate-500">
              No tienes categorías.{" "}
              <Link href="/ajustes" className="font-semibold text-[#4E857C]">
                Créalas en Ajustes
              </Link>{" "}
              o guarda sin categoría.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {data.categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategoryId(c.id)}
                  className={`rounded-2xl border p-2 text-center transition ${
                    categoryId === c.id
                      ? "border-[#6AA99E] bg-[#6AA99E]/10"
                      : "border-slate-100 dark:border-white/10"
                  }`}
                >
                  <span className="text-xl">{c.icon}</span>
                  <span className="block truncate text-[11px] font-medium">
                    {c.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <label className="rounded-2xl bg-white p-3 shadow-sm dark:bg-[#182229]">
        <span className="text-xs text-slate-500">Nota (opcional)</span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={type === "gasto" ? "Ej. compra semanal" : "Ej. nómina"}
          className="mt-1 w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </label>

      {error && <p className="text-sm font-medium text-red-500">{error}</p>}

      <button
        onClick={save}
        className="rounded-2xl bg-[#6AA99E] py-4 text-base font-bold text-white shadow-lg shadow-[#6AA99E]/30 active:scale-[0.99]"
      >
        Guardar {type}
      </button>
    </main>
  );
}
