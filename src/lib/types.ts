export type TxType = "ingreso" | "gasto";

export type AccountType = "banco" | "efectivo" | "tarjeta" | "ahorro";

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  currency: string; // ISO 4217: EUR, USD...
  initialBalance: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string; // emoji
  color: string; // hex
  budget: number; // presupuesto mensual, 0 = sin presupuesto
}

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  date: string; // YYYY-MM-DD
  accountId: string;
  categoryId: string | null; // null para ingresos sin categoría
  note: string;
}

export interface FinanceData {
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
}

export const EMPTY_DATA: FinanceData = {
  accounts: [],
  categories: [],
  transactions: [],
};
