"use client";

import { useState } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const configured = isSupabaseConfigured();

  const send = async () => {
    setError("");
    if (!email.includes("@")) {
      setError("Escribe un email válido.");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });
      if (error) throw error;
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo enviar el enlace.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-4 pt-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#6AA99E] text-3xl text-white shadow-lg">
        €
      </div>
      <h1 className="text-center text-2xl font-bold">Finanzas</h1>
      <p className="text-center text-sm text-slate-500">
        Acceso privado solo para ti, por email sin contraseña.
      </p>

      {!configured ? (
        <div className="rounded-3xl bg-white p-4 text-sm shadow-sm dark:bg-[#182229]">
          <p className="font-semibold">Modo local activo</p>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            Aún no has conectado Supabase, así que la app guarda todo en este
            móvil y no pide login. Para activar la URL privada con email:
          </p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-slate-600 dark:text-slate-300">
            <li>Crea un proyecto gratis en supabase.com.</li>
            <li>
              Ejecuta el SQL de <code>supabase/schema.sql</code>.
            </li>
            <li>Activa Email → Magic Link.</li>
            <li>
              Copia <code>.env.example</code> a <code>.env.local</code> con tus
              claves y redespliega.
            </li>
          </ol>
        </div>
      ) : sent ? (
        <div className="rounded-3xl bg-white p-5 text-center shadow-sm dark:bg-[#182229]">
          <p className="text-4xl">📩</p>
          <p className="mt-2 font-semibold">Revisa tu email</p>
          <p className="text-sm text-slate-500">
            Te hemos enviado un enlace para entrar en este dispositivo.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-white p-4 shadow-sm dark:bg-[#182229]">
          <label className="text-xs font-medium text-slate-500">
            Tu email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@email.com"
            className="mt-1 w-full rounded-2xl bg-slate-100 px-3 py-3 text-sm outline-none dark:bg-white/10"
          />
          {error && (
            <p className="mt-2 text-sm font-medium text-red-500">{error}</p>
          )}
          <button
            onClick={send}
            disabled={loading}
            className="mt-3 w-full rounded-2xl bg-[#6AA99E] py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            {loading ? "Enviando…" : "Enviar enlace de acceso"}
          </button>
        </div>
      )}
    </main>
  );
}
