import AsyncStorage from "@react-native-async-storage/async-storage";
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

const STORAGE_KEY = "chai_price_expenses";
const DATE_KEY = "chai_price_date";

export function getTodayDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const ExpenseContext = createContext<ExpenseContextType | null>(null);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ExpenseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const storedDate = await AsyncStorage.getItem(DATE_KEY);
      const today = getTodayDate();
      if (storedDate !== today) {
        await AsyncStorage.setItem(DATE_KEY, today);
        await AsyncStorage.removeItem(STORAGE_KEY);
        setItems([]);
      } else {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setItems(JSON.parse(raw));
      }
    } catch (e) {
      console.error("Failed to load data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const save = async (updated: ExpenseItem[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const addItem = useCallback(async (name: string, price: number) => {
    const today = getTodayDate();
    const now = Date.now();
    const newItem: ExpenseItem = {
      id: now,
      name: name.trim(),
      price,
      date: today,
      createdAt: now,
    };
    setItems((prev) => {
      const updated = [...prev, newItem];
      save(updated);
      return updated;
    });
  }, []);

  const deleteItem = useCallback(async (id: number) => {
    setItems((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      save(updated);
      return updated;
    });
  }, []);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <ExpenseContext.Provider value={{ items, total, addItem, deleteItem, isLoading }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpenseProvider");
  return ctx;
}

export function useHistoryDb() {
  const getHistoryDates = useCallback(async (): Promise<DaySummary[]> => {
    return [];
  }, []);

  const getExpensesByDate = useCallback(
    async (_date: string): Promise<ExpenseItem[]> => {
      return [];
    },
    []
  );

  const addItemToDate = useCallback(
    async (_name: string, _price: number, _date: string): Promise<ExpenseItem> => {
      return { id: 0, name: _name, price: _price, date: _date, createdAt: Date.now() };
    },
    []
  );

  const deleteItemFromDate = useCallback(async (_id: number): Promise<void> => {}, []);

  const getExpensesByRange = useCallback(
    async (_startDate: string, _endDate: string): Promise<ExpenseItem[]> => {
      return [];
    },
    []
  );

  return { getHistoryDates, getExpensesByDate, addItemToDate, deleteItemFromDate, getExpensesByRange };
}
