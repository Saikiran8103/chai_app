import {
  SQLiteProvider,
  useSQLiteContext,
  type SQLiteDatabase,
} from "expo-sqlite";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ExpenseItem = {
  id: number;
  name: string;
  price: number;
  date: string;
  createdAt: number;
};

export type DaySummary = {
  date: string;
  total: number;
  count: number;
};

type ExpenseContextType = {
  items: ExpenseItem[];
  total: number;
  addItem: (name: string, price: number) => Promise<void>;
  deleteItem: (id: number) => Promise<void>;
  isLoading: boolean;
};

export function getTodayDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function migrateDb(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS expenses (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL,
      price     REAL    NOT NULL,
      date      TEXT    NOT NULL,
      createdAt INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses (date);
  `);
}

const ExpenseContext = createContext<ExpenseContextType | null>(null);

function ExpenseStore({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadToday = useCallback(async () => {
    const today = getTodayDate();
    const rows = await db.getAllAsync<ExpenseItem>(
      "SELECT * FROM expenses WHERE date = ? ORDER BY createdAt ASC",
      [today]
    );
    setItems(rows);
  }, [db]);

  useEffect(() => {
    loadToday().finally(() => setIsLoading(false));
  }, [loadToday]);

  const addItem = useCallback(
    async (name: string, price: number) => {
      const today = getTodayDate();
      const now = Date.now();
      const result = await db.runAsync(
        "INSERT INTO expenses (name, price, date, createdAt) VALUES (?, ?, ?, ?)",
        [name.trim(), price, today, now]
      );
      const newItem: ExpenseItem = {
        id: result.lastInsertRowId,
        name: name.trim(),
        price,
        date: today,
        createdAt: now,
      };
      setItems((prev) => [...prev, newItem]);
    },
    [db]
  );

  const deleteItem = useCallback(
    async (id: number) => {
      await db.runAsync("DELETE FROM expenses WHERE id = ?", [id]);
      setItems((prev) => prev.filter((item) => item.id !== id));
    },
    [db]
  );

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <ExpenseContext.Provider value={{ items, total, addItem, deleteItem, isLoading }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  return (
    <SQLiteProvider databaseName="chai_price.db" onInit={migrateDb}>
      <ExpenseStore>{children}</ExpenseStore>
    </SQLiteProvider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpenseProvider");
  return ctx;
}

export function useHistoryDb() {
  const db = useSQLiteContext();

  const getHistoryDates = useCallback(async (): Promise<DaySummary[]> => {
    const today = getTodayDate();
    return db.getAllAsync<DaySummary>(
      `SELECT date,
              SUM(price) as total,
              COUNT(*)   as count
       FROM expenses
       WHERE date != ?
       GROUP BY date
       ORDER BY date DESC`,
      [today]
    );
  }, [db]);

  const getExpensesByDate = useCallback(
    async (date: string): Promise<ExpenseItem[]> => {
      return db.getAllAsync<ExpenseItem>(
        "SELECT * FROM expenses WHERE date = ? ORDER BY createdAt ASC",
        [date]
      );
    },
    [db]
  );

  const addItemToDate = useCallback(
    async (name: string, price: number, date: string): Promise<ExpenseItem> => {
      const now = Date.now();
      const result = await db.runAsync(
        "INSERT INTO expenses (name, price, date, createdAt) VALUES (?, ?, ?, ?)",
        [name.trim(), price, date, now]
      );
      return {
        id: result.lastInsertRowId,
        name: name.trim(),
        price,
        date,
        createdAt: now,
      };
    },
    [db]
  );

  const deleteItemFromDate = useCallback(
    async (id: number): Promise<void> => {
      await db.runAsync("DELETE FROM expenses WHERE id = ?", [id]);
    },
    [db]
  );

  const getExpensesByRange = useCallback(
    async (startDate: string, endDate: string): Promise<ExpenseItem[]> => {
      return db.getAllAsync<ExpenseItem>(
        "SELECT * FROM expenses WHERE date >= ? AND date <= ? ORDER BY date ASC, createdAt ASC",
        [startDate, endDate]
      );
    },
    [db]
  );

  return { getHistoryDates, getExpensesByDate, addItemToDate, deleteItemFromDate, getExpensesByRange };
}
