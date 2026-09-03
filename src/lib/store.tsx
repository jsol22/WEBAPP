"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  Account,
  Category,
  FinanceData,
  Transaction,
  TxType,
} from "./types";
import { EMPTY_DATA } from "./types";
import { currentMonthKey, monthKey } from "./currencies";

const STORAGE_KEY = "finanzas-data-v1";

function load(): FinanceData {
  if (typeof window === "undefined") return EMPTY_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_DATA;
    const parsed = JSON.parse(raw) as FinanceData;
    return {
      accounts: parsed.accounts ?? [],
      categories: parsed.categories ?? [],
      transactions: parsed.transactions ?? [],
    };
  } catch {
    return EMPTY_DATA;
  }
}

interface AddTxInput {
  type: TxType;
  amount: number;
  date: string;
  accountId: string;
  categoryId: string | null;
  note: string;
}

interface FinanceCtx {
  data: FinanceData;
  month: string;
  setMonth: (m: string) => void;
  addTransaction: (t: AddTxInput) => void;
  deleteTransaction: (id: string) => void;
  addAccount: (a: Account) => void;
  deleteAccount: (id: string) => void;
  addCategory: (c: Category) => void;
  updateCategory: (c: Category) => void;
  deleteCategory: (id: string) => void;
  resetAll: () => void;
  // derivados
  balanceByAccount: Record<string, number>;
  totalBalanceEUR: number;
  monthIncome: number;
  monthExpenses: number;
  monthBalance: number;
  spentByCategory: Record<string, number>;
}

const Ctx = createContext<FinanceCtx | null>(null);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<FinanceData>(EMPTY_DATA);
  const [month, setMonth] = useState<string>(currentMonthKey());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        /* almacenamiento lleno o privado: ignorar */
      }
    }
  }, [data, hydrated]);

  const addTransaction = useCallback((t: AddTxInput) => {
    const tx: Transaction = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      ...t,
    };
    setData((d) => ({ ...d, transactions: [tx, ...d.transactions] }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      transactions: d.transactions.filter((t) => t.id !== id),
    }));
  }, []);

  const addAccount = useCallback((a: Account) => {
    setData((d) => ({ ...d, accounts: [...d.accounts, a] }));
  }, []);

  const deleteAccount = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      accounts: d.accounts.filter((a) => a.id !== id),
      transactions: d.transactions.filter((t) => t.accountId !== id),
    }));
  }, []);

  const addCategory = useCallback((c: Category) => {
    setData((d) => ({ ...d, categories: [...d.categories, c] }));
  }, []);

  const updateCategory = useCallback((c: Category) => {
    setData((d) => ({
      ...d,
      categories: d.categories.map((x) => (x.id === c.id ? c : x)),
    }));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      categories: d.categories.filter((c) => c.id !== id),
      transactions: d.transactions.map((t) =>
        t.categoryId === id ? { ...t, categoryId: null } : t
      ),
    }));
  }, []);

  const resetAll = useCallback(() => {
    setData(EMPTY_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* noop */
    }
  }, []);

  const derived = useMemo(() => {
    const balanceByAccount: Record<string, number> = {};
    for (const a of data.accounts) balanceByAccount[a.id] = a.initialBalance;
    for (const t of data.transactions) {
      const sign = t.type === "ingreso" ? 1 : -1;
      balanceByAccount[t.accountId] =
        (balanceByAccount[t.accountId] ?? 0) + sign * t.amount;
    }
    // Total: suma simple (si hay varias divisas se suman por separado en la UI).
    // Aquí damos el total en la divisa mayoritaria o EUR si no hay cuentas.
    const totalBalanceEUR = Object.values(balanceByAccount).reduce(
      (s, v) => s + v,
      0
    );

    const mTx = data.transactions.filter((t) => monthKey(t.date) === month);
    const monthIncome = mTx
      .filter((t) => t.type === "ingreso")
      .reduce((s, t) => s + t.amount, 0);
    const monthExpenses = mTx
      .filter((t) => t.type === "gasto")
      .reduce((s, t) => s + t.amount, 0);

    const spentByCategory: Record<string, number> = {};
    for (const t of mTx) {
      if (t.type !== "gasto" || !t.categoryId) continue;
      spentByCategory[t.categoryId] =
        (spentByCategory[t.categoryId] ?? 0) + t.amount;
    }

    return {
      balanceByAccount,
      totalBalanceEUR,
      monthIncome,
      monthExpenses,
      monthBalance: monthIncome - monthExpenses,
      spentByCategory,
    };
  }, [data, month]);

  const value: FinanceCtx = {
    data,
    month,
    setMonth,
    addTransaction,
    deleteTransaction,
    addAccount,
    deleteAccount,
    addCategory,
    updateCategory,
    deleteCategory,
    resetAll,
    ...derived,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFinance(): FinanceCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFinance debe usarse dentro de FinanceProvider");
  return ctx;
}
