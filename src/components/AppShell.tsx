"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "./AppProvider";
import {
  BrandMark,
  CatalogIcon,
  BookmarkIcon,
  UploadIcon,
  ChartIcon,
  ShieldIcon,
  SunIcon,
  MoonIcon,
  GlobeIcon,
  UserIcon,
} from "./Icons";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, toggleLocale, theme, toggleTheme, user, setUser, t } = useApp();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.refresh();
  }

  const navItems = [
    {
      key: "catalog",
      href: "/",
      label: t.nav.catalog,
      shortLabel: t.nav.catalog,
      icon: CatalogIcon,
      active: pathname === "/" || pathname.startsWith("/documents/"),
    },
    {
      key: "library",
      href: "/library",
      label: t.nav.library,
      shortLabel: locale === "id" ? "Pustaka" : "Library",
      icon: BookmarkIcon,
      active: pathname.startsWith("/library"),
    },
    {
      key: "manage",
      href: "/manage",
      label: t.nav.manage,
      shortLabel: locale === "id" ? "Kelola" : "Manage",
      icon: UploadIcon,
      active: pathname.startsWith("/manage"),
    },
    {
      key: "statistics",
      href: "/statistics",
      label: t.nav.statistics,
      shortLabel: locale === "id" ? "Statistik" : "Stats",
      icon: ChartIcon,
      active: pathname.startsWith("/statistics"),
    },
    ...(user?.role === "ADMIN"
      ? [
          {
            key: "admin",
            href: "/admin",
            label: t.nav.admin,
            shortLabel: "Admin",
            icon: ShieldIcon,
            active: pathname.startsWith("/admin"),
          },
        ]
      : []),
  ];

  const mobileNavItems = navItems;

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[var(--md-surface)] text-[var(--md-on-surface)]">
      {/* Desktop & Tablet Material You Navigation Rail / Drawer */}
      <aside
        aria-label="Primary Navigation Rail"
        className="hidden md:flex fixed left-0 top-0 bottom-0 z-30 w-[88px] xl:w-[236px] flex-col justify-between bg-[var(--md-surface-low)] border-r border-[var(--md-outline-variant)]/70 py-5 px-2.5 xl:px-4"
      >
        <div className="flex flex-col gap-6">
          <Link
            href="/"
            prefetch={false}
            className="group flex flex-col xl:flex-row items-center gap-2 xl:gap-3 px-1 xl:px-2 py-1.5 rounded-2xl text-[var(--md-primary)] hover:bg-[var(--md-primary-container)]/45 active:scale-[0.98] transition-[background-color,transform] duration-150"
          >
            <span className="inline-flex shrink-0 transition-transform duration-150 group-hover:scale-105">
              <BrandMark className="w-8 h-8" />
            </span>
            <div className="hidden xl:flex flex-col leading-tight">
              <span className="font-serif text-lg font-semibold tracking-tight text-[var(--md-on-surface)]">
                {t.brand.name}
              </span>
              <span className="text-[11px] font-medium text-[var(--md-on-surface-variant)]">
                FST Digital Archive
              </span>
            </div>
          </Link>

          <nav className="flex flex-col gap-1.5" aria-label="Main sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  prefetch={false}
                  aria-current={item.active ? "page" : undefined}
                  className={`relative group flex flex-col xl:flex-row items-center xl:justify-start justify-center gap-1 xl:gap-3.5 min-h-[48px] px-1 xl:px-4 py-2 rounded-2xl xl:rounded-full text-xs xl:text-sm font-medium active:scale-[0.98] transition-[color,background-color,transform] duration-150 ${
                    item.active
                      ? "xl:bg-[var(--md-secondary-container)] xl:md-elevation-1 text-[var(--md-on-secondary-container)] font-semibold"
                      : "text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)] hover:text-[var(--md-on-surface)]"
                  }`}
                >
                  <span
                    className={`relative flex items-center justify-center w-14 h-8 xl:w-auto xl:h-auto rounded-full transition-[background-color,color] duration-150 ${
                      item.active
                        ? "bg-[var(--md-secondary-container)] xl:bg-transparent text-[var(--md-on-secondary-container)]"
                        : "group-hover:bg-[var(--md-surface-high)] xl:group-hover:bg-transparent"
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                  </span>
                  <span className="xl:hidden text-center leading-tight">
                    {item.shortLabel}
                  </span>
                  <span className="hidden xl:inline text-left leading-tight">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-[var(--md-outline-variant)]/60 pt-4">
          {user ? (
            <div className="flex flex-col gap-2">
              <div className="hidden xl:flex flex-col px-3.5 py-2.5 rounded-2xl bg-[var(--md-surface-container)] border border-[var(--md-outline-variant)]/60">
                <span className="text-xs font-semibold text-[var(--md-on-surface)] truncate">
                  {user.name}
                </span>
                <span className="text-[11px] font-mono text-[var(--md-primary)]">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 min-h-[44px] px-2 xl:px-4 rounded-full text-xs xl:text-sm font-medium text-[var(--md-tertiary)] hover:bg-[var(--md-tertiary-container)]/65 active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
              >
                <UserIcon className="w-5 h-5 shrink-0" />
                <span>{t.nav.logout}</span>
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              prefetch={false}
              className="flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 min-h-[44px] px-2 xl:px-4 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs xl:text-sm font-semibold hover:opacity-92 active:scale-[0.98] transition-[opacity,transform] duration-150 md-elevation-1"
            >
              <UserIcon className="w-5 h-5 shrink-0" />
              <span>{t.nav.login}</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Top App Bar (Solid high-speed surface on mobile, light translucent on desktop) */}
      <header className="sticky top-0 z-20 md:pl-[88px] xl:pl-[236px] bg-[var(--md-surface)] md:bg-[var(--md-surface)]/95 border-b border-[var(--md-outline-variant)]/60">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 shrink">
            <Link
              href="/"
              prefetch={false}
              className="md:hidden flex items-center gap-1.5 text-[var(--md-primary)] min-w-0"
            >
              <BrandMark className="w-6 h-6 shrink-0" />
              <span className="font-serif text-base font-semibold text-[var(--md-on-surface)] whitespace-nowrap">
                {t.brand.name}
              </span>
            </Link>
            <span className="hidden md:inline-block text-sm font-medium text-[var(--md-on-surface-variant)] truncate">
              {t.brand.faculty}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Language Switcher (ID / EN) */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={`${t.nav.language}: ${locale.toUpperCase()}`}
              className="inline-flex items-center gap-1 min-h-[44px] px-2.5 sm:px-3.5 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/80 text-[11px] sm:text-xs font-semibold tracking-wide text-[var(--md-on-surface)] active:scale-95 transition-[background-color,border-color,transform] duration-150 cursor-pointer"
            >
              <GlobeIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--md-primary)] shrink-0" />
              <span className={locale === "id" ? "text-[var(--md-primary)] font-bold" : "opacity-60"}>
                ID
              </span>
              <span className="opacity-35">/</span>
              <span className={locale === "en" ? "text-[var(--md-primary)] font-bold" : "opacity-60"}>
                EN
              </span>
            </button>

            {/* Theme Switcher (Light / Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "light" ? t.nav.themeDark : t.nav.themeLight}
              title={theme === "light" ? t.nav.themeDark : t.nav.themeLight}
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/80 text-[var(--md-on-surface)] active:scale-92 transition-[background-color,border-color,transform] duration-150 cursor-pointer"
            >
              {theme === "light" ? (
                <MoonIcon className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <SunIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--md-tertiary)]" />
              )}
            </button>

            {/* Mobile quick account button */}
            <div className="md:hidden">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center min-h-[44px] px-3 rounded-full bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)] text-xs font-semibold active:scale-95 transition-transform duration-150 cursor-pointer"
                >
                  {t.nav.logout}
                </button>
              ) : (
                <Link
                  href="/auth"
                  prefetch={false}
                  className="inline-flex items-center min-h-[44px] px-3.5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold active:scale-95 transition-transform duration-150"
                >
                  {t.nav.login}
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <div className="flex-1 md:pl-[88px] xl:pl-[236px] pb-24 md:pb-12">
        {children}
      </div>

      {/* Mobile Material You Bottom Navigation Bar (< 768px) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--md-surface-container)] border-t border-[var(--md-outline-variant)]/80 px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div
          className={`grid gap-1 max-w-md mx-auto ${
            mobileNavItems.length === 5 ? "grid-cols-5" : "grid-cols-4"
          }`}
        >
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                prefetch={false}
                aria-current={item.active ? "page" : undefined}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-xl text-[11px] font-medium text-[var(--md-on-surface-variant)] active:scale-95 transition-transform duration-100"
              >
                <span
                  className={`flex items-center justify-center w-12 h-7 rounded-full transition-[background-color,color] duration-150 ${
                    item.active
                      ? "bg-[var(--md-secondary-container)] text-[var(--md-on-secondary-container)]"
                      : "text-[var(--md-on-surface-variant)]"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span
                  className={`truncate max-w-full px-0.5 ${
                    item.active ? "font-semibold text-[var(--md-on-surface)]" : ""
                  }`}
                >
                  {item.shortLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
