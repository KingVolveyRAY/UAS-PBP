"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "motion/react";
import { DICTIONARY, type Locale } from "@/lib/i18n";

export type ThemeMode = "light" | "dark";

export interface AuthUserState {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "USER";
  programStudi: string | null;
}

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  user: AuthUserState | null;
  setUser: (user: AuthUserState | null) => void;
  refreshUser: () => Promise<void>;
  t: (typeof DICTIONARY)[Locale];
}

const SETTINGS_EVENT = "fst-settings-change";

function subscribeSettings(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SETTINGS_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SETTINGS_EVENT, callback);
  };
}

function getLocaleSnapshot(): Locale {
  if (typeof window === "undefined") return "id";
  const val = window.localStorage.getItem("fst_locale");
  return val === "en" ? "en" : "id";
}

function getThemeSnapshot(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const val = window.localStorage.getItem("fst_theme");
  return val === "dark" ? "dark" : "light";
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: AuthUserState | null;
}) {
  const locale = useSyncExternalStore<Locale>(
    subscribeSettings,
    getLocaleSnapshot,
    () => "id"
  );
  const theme = useSyncExternalStore<ThemeMode>(
    subscribeSettings,
    getThemeSnapshot,
    () => "light"
  );
  const [user, setUser] = useState<AuthUserState | null>(initialUser);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((loc: Locale) => {
    window.localStorage.setItem("fst_locale", loc);
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "id" ? "en" : "id");
  }, [locale, setLocale]);

  const toggleTheme = useCallback(() => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("fst_theme", next);
    window.dispatchEvent(new Event(SETTINGS_EVENT));
  }, [theme]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: AuthUserState | null };
        setUser(data.user);
      }
    } catch {
      // Ignore transient network failures
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        theme,
        toggleTheme,
        user,
        setUser,
        refreshUser,
        t: DICTIONARY[locale],
      }}
    >
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
