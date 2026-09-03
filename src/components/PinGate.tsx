"use client";

import { useEffect, useState } from "react";

const PIN_KEY = "finanzas-pin";

export default function PinGate({ children }: { children: React.ReactNode }) {
  const [required, setRequired] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const pin = localStorage.getItem(PIN_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (pin && /^\d{4}$/.test(pin)) setRequired(true);
    } catch {
      /* sin acceso a storage */
    }
  }, []);

  if (!required) return <>{children}</>;

  const check = () => {
    const saved = localStorage.getItem(PIN_KEY) ?? "";
    if (value === saved) {
      setRequired(false);
    } else {
      setError("PIN incorrecto.");
      setValue("");
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#6AA99E] text-3xl text-white">
        €
      </div>
      <h1 className="text-xl font-bold">Finanzas</h1>
      <p className="text-sm text-slate-500">Introduce tu PIN de 4 dígitos</p>
      <input
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, 4))}
        onKeyDown={(e) => {
          if (e.key === "Enter") check();
        }}
        inputMode="numeric"
        autoFocus
        placeholder="••••"
        className="w-40 rounded-2xl bg-white py-3 text-center text-2xl tracking-[0.5em] shadow-sm outline-none dark:bg-[#182229]"
      />
      {error && <p className="text-sm font-medium text-red-500">{error}</p>}
      <button
        onClick={check}
        className="rounded-2xl bg-[#6AA99E] px-8 py-3 text-sm font-bold text-white"
      >
        Desbloquear
      </button>
    </div>
  );
}
