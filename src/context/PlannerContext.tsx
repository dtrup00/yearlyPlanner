import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CollectionKey, PlannerData, PlannerItem, PlannerSettings } from '../types';
import { createEmptyData, createSampleData, migrateStoredWorkspace, validatePlannerData } from '../data/initialData';

const STORAGE_KEY = 'yearly-planner-v1';

interface PlannerContextValue {
  data: PlannerData;
  addItem: <K extends CollectionKey>(collection: K, item: PlannerData[K][number]) => void;
  updateItem: <K extends CollectionKey>(collection: K, item: PlannerData[K][number]) => void;
  removeItem: (collection: CollectionKey, id: string) => void;
  toggleHabit: (habitId: string, date: string) => void;
  setWater: (date: string, glasses: number) => void;
  setWeight: (date: string, weight: number | null) => void;
  updateSettings: (settings: PlannerSettings) => void;
  importData: (value: unknown) => void;
  restoreSample: () => void;
  clearAll: () => void;
}

const PlannerContext = createContext<PlannerContextValue | null>(null);

function loadData(): PlannerData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? migrateStoredWorkspace(validatePlannerData(JSON.parse(stored))) : createSampleData();
  } catch {
    return createSampleData();
  }
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PlannerData>(loadData);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // The app remains usable when browser storage is unavailable or full.
    }
  }, [data]);

  const value = useMemo<PlannerContextValue>(() => ({
    data,
    addItem: (collection, item) => {
      setData((current) => ({ ...current, [collection]: [...current[collection], item] }));
    },
    updateItem: (collection, item) => {
      setData((current) => ({
        ...current,
        [collection]: current[collection].map((entry: PlannerItem) => entry.id === item.id ? item : entry),
      }));
    },
    removeItem: (collection, id) => {
      setData((current) => {
        const next = {
          ...current,
          [collection]: current[collection].filter((entry: PlannerItem) => entry.id !== id),
        };
        if (collection === 'habits') {
          const habitLogs = { ...current.habitLogs };
          delete habitLogs[id];
          next.habitLogs = habitLogs;
        }
        return next;
      });
    },
    toggleHabit: (habitId, date) => {
      setData((current) => {
        const existing = current.habitLogs[habitId] ?? [];
        const dates = existing.includes(date) ? existing.filter((entry) => entry !== date) : [...existing, date];
        return { ...current, habitLogs: { ...current.habitLogs, [habitId]: dates } };
      });
    },
    setWater: (date, glasses) => {
      setData((current) => ({
        ...current,
        waterLogs: { ...current.waterLogs, [date]: Math.max(0, Math.min(20, glasses)) },
      }));
    },
    setWeight: (date, weight) => {
      setData((current) => {
        const weightLogs = { ...current.weightLogs };
        if (weight === null) delete weightLogs[date];
        else weightLogs[date] = Math.max(20, Math.min(500, Math.round(weight * 10) / 10));
        return { ...current, weightLogs };
      });
    },
    updateSettings: (settings) => {
      setData((current) => ({ ...current, settings }));
    },
    importData: (value) => setData(validatePlannerData(value)),
    restoreSample: () => setData(createSampleData()),
    clearAll: () => setData((current) => ({
      ...createEmptyData(),
      settings: current.settings,
    })),
  }), [data]);

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner(): PlannerContextValue {
  const context = useContext(PlannerContext);
  if (!context) throw new Error('usePlanner must be used inside PlannerProvider');
  return context;
}
