import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type ExpenseItem = {
  id: string;
  name: string;
  price: number;
  createdAt: number;
};

type ExpenseContextType = {
  items: ExpenseItem[];
  total: number;
  addItem: (name: string, price: number) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  isLoading: boolean;
};

const STORAGE_KEY = "chai_price_expenses";
const DATE_KEY = "chai_price_date";

function getTodayDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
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
        if (raw) {
          setItems(JSON.parse(raw));
        }
      }
    } catch (e) {
      console.error("Failed to load data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveItems = async (updated: ExpenseItem[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const addItem = useCallback(async (name: string, price: number) => {
    const newItem: ExpenseItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: name.trim(),
      price,
      createdAt: Date.now(),
    };
    setItems((prev) => {
      const updated = [...prev, newItem];
      saveItems(updated);
      return updated;
    });
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    setItems((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      saveItems(updated);
      return updated;
    });
  }, []);

  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <ExpenseContext.Provider
      value={{ items, total, addItem, deleteItem, isLoading }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpenseProvider");
  return ctx;
}
