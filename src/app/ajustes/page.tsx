"use client";

import { useState } from "react";
import { useFinance } from "@/lib/store";
import { CURRENCIES, currencySymbol, formatMoney, uid } from "@/lib/currencies";
import type { AccountType } from "@/lib/types";
import { Trash2 } from "lucide-react";

const ACCOUNT_LABELS: Record<AccountType, string> = {
  banco: "Banco",
  efectivo: "Efectivo",
  tarjeta: "Tarjeta",
  ahorro: "Ahorro",
};

const SUGGESTED_CATEGORIES = [
  { name: "Comida", icon: "🛒", color: "#6AA99E" },
  { name: "Casa", icon: "🏠", color: "#7AA5D2" },
  { name: "Transporte", icon: "🚇", color: "#E0A458" },
  { name: "Ocio", icon: "🎬", color: "#B48AC7" },
  { name: "Salud", icon: "💊", color: "#E07856" },
  { name: "Ropa", icon: "👕", color: "#8FB8A8" },
  { name: "Servicios", icon: "💡", color: "#7FB3D5" },
  { name: "Otros", icon: "📦", color: "#9AA5B1" },
];

const PIN_KEY = "finanzas-pin";

export default function AjustesPage() {
  const {
    data,
    addAccount,
    deleteAccount,
    addCategory,
    updateCategory,
    deleteCategory,
    deleteTransaction,
    resetAll,
    balanceByAccount,
  } = useFinance();

  const [accName, setAccName] = useState("");
  const [accType, setAccType] = useState<AccountType>("banco");
  const [accCur, setAccCur] = useState("EUR");
  const [accBal, setAccBal] = useState("");

  const [catName, setCatName] = useState("");
  const [catIcon, setCatIcon] = useState("🛒");
  const [catColor, setCatColor] = useState("#6AA99E");

  const [pin, setPin] = useState(
    typeof window !== "undefined" ? localStorage.getItem(PIN_KEY) ?? "" : ""
  );

  const saveAccount = () => {
    if (!accName.trim()) return;
    addAccount({
      id: uid(),
      name: accName.trim(),
      type: accType,
      currency: accCur,
      initialBalance: Number(accBal.replace(",", ".")) || 0,
    });
    setAccName("");
    setAccBal("");
  };

  const saveCategory = () => {
    if (!catName.trim()) return;
    addCategory({
      id: uid(),
      name: catName.trim(),
      icon: catIcon || "📦",
      color: catColor,
      budget: 0,
    });
    setCatName("");
  };

  const savePin = () => {
    const v = pin.trim();
    if (v && !/^\d{4}$/.test(v)) {
      alert("El PIN debe ser de 4 dígitos.");
      return;
    }
    if (!v) localStorage.removeItem(PIN_KEY);
    else localStorage.setItem(PIN_KEY, v);
    alert(v ? "PIN activado. Se pedirá al abrir la app." : "PIN desactivado.");
  };

  return (
    <main className="flex flex-1 flex-col gap-4 pt-6">
      <h1 className="text-xl font-bold">Ajustes</h1>

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="font-semibold">Cuentas (multicuenta + divisa)</p>
        <p className="text-xs text-slate-500">
          Cada cuenta puede tener su divisa: EUR, USD…
        </p>
        <ul className="mt-2 divide-y divide-slate-100 dark:divide-white/5">
          {data.accounts.map((a) => (
            <li key={a.id} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">{a.name}</p>
                <p className="text-xs text-slate-500">
                  {ACCOUNT_LABELS[a.type]} · {a.currency} (
                  {currencySymbol(a.currency)}) ·{" "}
                  {formatMoney(balanceByAccount[a.id] ?? 0, a.currency)}
                </p>
              </div>
              <button
                onClick={() => {
                  if (confirm(`¿Eliminar ${a.name} y sus movimientos?`))
                    deleteAccount(a.id);
                }}
                className="rounded-full p-2 text-slate-400"
                aria-label={`Eliminar ${a.name}`}
              >
                <Trash2 size={17} />
              </button>
            </li>
          ))}
          {data.accounts.length === 0 && (
            <li className="py-2 text-sm text-slate-500">Sin cuentas todavía.</li>
          )}
        </ul>
        <div className="mt-3 space-y-2">
          <input
            value={accName}
            onChange={(e) => setAccName(e.target.value)}
            placeholder="Nombre (ej. BBVA, Efectivo)"
            className="w-full rounded-2xl bg-slate-100 px-3 py-2.5 text-sm outline-none dark:bg-white/10"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={accType}
              onChange={(e) => setAccType(e.target.value as AccountType)}
              className="rounded-2xl bg-slate-100 px-2 py-2.5 text-sm dark:bg-white/10"
            >
              {Object.entries(ACCOUNT_LABELS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <select
              value={accCur}
              onChange={(e) => setAccCur(e.target.value)}
              className="rounded-2xl bg-slate-100 px-2 py-2.5 text-sm dark:bg-white/10"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} {c.symbol}
                </option>
              ))}
            </select>
            <input
              value={accBal}
              onChange={(e) => setAccBal(e.target.value)}
              inputMode="decimal"
              placeholder="Saldo 0"
              className="rounded-2xl bg-slate-100 px-3 py-2.5 text-sm outline-none dark:bg-white/10"
            />
          </div>
          <button
            onClick={saveAccount}
            className="w-full rounded-2xl bg-slate-900 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
          >
            Añadir cuenta
          </button>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="font-semibold">Categorías y presupuestos</p>
        <p className="text-xs text-slate-500">
          Pon un presupuesto mensual para recibir avisos al 80% y 100%.
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SUGGESTED_CATEGORIES.map((s) => (
            <button
              key={s.name}
              onClick={() =>
                addCategory({ id: uid(), ...s, budget: 0 })
              }
              className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium dark:bg-white/10"
            >
              + {s.icon} {s.name}
            </button>
          ))}
        </div>
        <ul className="mt-2 divide-y divide-slate-100 dark:divide-white/5">
          {data.categories.map((c) => (
            <li key={c.id} className="flex items-center gap-2 py-2">
              <span className="text-xl">{c.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-medium">{c.name}</p>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  Presupuesto:
                  <input
                    type="number"
                    min={0}
                    value={c.budget}
                    onChange={(e) =>
                      updateCategory({
                        ...c,
                        budget: Number(e.target.value) || 0,
                      })
                    }
                    className="w-20 rounded-lg bg-slate-100 px-2 py-1 outline-none dark:bg-white/10"
                  />
                  €/mes
                </div>
              </div>
              <input
                type="color"
                value={c.color}
                onChange={(e) =>
                  updateCategory({ ...c, color: e.target.value })
                }
                className="h-8 w-8 rounded-full"
                aria-label={`Color de ${c.name}`}
              />
              <button
                onClick={() => {
                  if (confirm(`¿Eliminar ${c.name}?`)) deleteCategory(c.id);
                }}
                className="rounded-full p-2 text-slate-400"
                aria-label={`Eliminar ${c.name}`}
              >
                <Trash2 size={17} />
              </button>
            </li>
          ))}
          {data.categories.length === 0 && (
            <li className="py-2 text-sm text-slate-500">
              Sin categorías. Toca las sugerencias de arriba.
            </li>
          )}
        </ul>
        <div className="mt-3 grid grid-cols-[3rem_1fr_auto] gap-2">
          <input
            value={catIcon}
            onChange={(e) => setCatIcon(e.target.value)}
            className="rounded-2xl bg-slate-100 py-2 text-center text-lg dark:bg-white/10"
            aria-label="Icono"
          />
          <input
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Nueva categoría"
            className="rounded-2xl bg-slate-100 px-3 py-2 text-sm outline-none dark:bg-white/10"
          />
          <input
            type="color"
            value={catColor}
            onChange={(e) => setCatColor(e.target.value)}
            className="h-10 w-10"
            aria-label="Color"
          />
        </div>
        <button
          onClick={saveCategory}
          className="mt-2 w-full rounded-2xl bg-slate-900 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-slate-900"
        >
          Añadir categoría
        </button>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="font-semibold">Privacidad en este móvil</p>
        <p className="text-xs text-slate-500">
          PIN de 4 dígitos para abrir la app. Además, protege la URL con login
          (ver web de login).
        </p>
        <div className="mt-2 flex gap-2">
          <input
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            inputMode="numeric"
            maxLength={4}
            placeholder="––––"
            className="w-24 rounded-2xl bg-slate-100 py-2 text-center tracking-[0.5em] outline-none dark:bg-white/10"
          />
          <button
            onClick={savePin}
            className="flex-1 rounded-2xl bg-[#6AA99E] py-2 text-sm font-semibold text-white"
          >
            Guardar PIN
          </button>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
        <p className="font-semibold">Movimientos recientes</p>
        {data.transactions.length === 0 ? (
          <p className="text-sm text-slate-500">Nada que borrar.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-white/5">
            {[...data.transactions]
              .sort((a, b) => (a.date < b.date ? 1 : -1))
              .slice(0, 15)
              .map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between py-1.5 text-sm"
                >
                  <span>
                    {t.date} · {t.type} · {formatMoney(t.amount)}
                  </span>
                  <button
                    onClick={() => deleteTransaction(t.id)}
                    className="rounded-full p-1.5 text-slate-400"
                    aria-label="Borrar movimiento"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
          </ul>
        )}
        <button
          onClick={() => {
            if (confirm("¿Borrar TODOS los datos de este móvil?"))
              resetAll();
          }}
          className="mt-3 w-full rounded-2xl bg-red-50 py-2.5 text-sm font-semibold text-red-600 dark:bg-red-950/40 dark:text-red-300"
        >
          Borrar todo y empezar de cero
        </button>
      </section>

      <section className="rounded-3xl bg-white p-4 text-xs text-slate-500 shadow-sm dark:bg-[#182229]">
        <p className="font-semibold text-slate-700 dark:text-slate-200">
          Instalar en iPhone
        </p>
        <p className="mt-1">
          Abre esta web en Safari → Compartir → «Añadir a pantalla de inicio».
          Se llamará <b>Finanzas</b> y abrirá a pantalla completa.
        </p>
      </section>
    </main>
  );
}
