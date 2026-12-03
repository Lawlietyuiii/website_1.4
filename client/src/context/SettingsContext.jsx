import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const SettingsContext = createContext(null);
const FALLBACK = { storeName: "", managerName: "", managerRole: "", defaultReorderLevel: 20, categories: [] };

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK);

  useEffect(() => {
    api.get("/settings").then(setSettings).catch(() => {});
  }, []);

  const saveSettings = useCallback(async (data) => {
    const saved = await api.put("/settings", data);
    setSettings(saved);
    return saved;
  }, []);

  return <SettingsContext.Provider value={{ settings, saveSettings }}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
