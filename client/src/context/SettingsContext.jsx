import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

const SettingsContext = createContext(null);
const FALLBACK = { storeName: "", managerName: "", managerRole: "", defaultReorderLevel: 20, categories: [] };

export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const userId = user?._id;
  const [settings, setSettings] = useState(FALLBACK);

  // Settings are behind login now, so load them once someone is signed in.
  useEffect(() => {
    if (!userId) return;
    api.get("/settings").then(setSettings).catch(() => {});
  }, [userId]);

  const saveSettings = useCallback(async (data) => {
    const saved = await api.put("/settings", data);
    setSettings(saved);
    return saved;
  }, []);

  // Signed out means no store details are shown.
  const value = { settings: userId ? settings : FALLBACK, saveSettings };
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
