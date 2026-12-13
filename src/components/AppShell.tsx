"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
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

const SPRING_SNAPPY = { type: "spring" as const, stiffness: 360, damping: 28 };

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, toggleLocale, theme, toggleTheme, user, setUser, t } = useApp();

  const { scrollYProgress } = useScroll();
  const progressScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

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
      href: "/#statistics",
      label: t.nav.statistics,
      shortLabel: locale === "id" ? "Statistik" : "Stats",
      icon: ChartIcon,
      active: false,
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

  const mobileNavItems = [
    navItems[0],
    navItems[1],
    navItems[2],
    user?.role === "ADMIN" ? navItems[4] : navItems[3],
  ];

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
            className="group flex flex-col xl:flex-row items-center gap-2 xl:gap-3 px-1 xl:px-2 py-1.5 rounded-2xl text-[var(--md-primary)] hover:bg-[var(--md-primary-container)]/45 transition-[background-color] duration-200"
          >
            <motion.span
              whileHover={{ rotate: -6, scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_SNAPPY}
              className="inline-flex shrink-0"
            >
              <BrandMark className="w-8 h-8" />
            </motion.span>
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
                  aria-current={item.active ? "page" : undefined}
                  className={`relative group flex flex-col xl:flex-row items-center xl:justify-start justify-center gap-1 xl:gap-3.5 min-h-[48px] px-1 xl:px-4 py-2 rounded-2xl xl:rounded-full text-xs xl:text-sm font-medium transition-[color,background-color] duration-200 ${
                    item.active
                      ? "text-[var(--md-on-secondary-container)] font-semibold"
                      : "text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)] hover:text-[var(--md-on-surface)]"
                  }`}
                >
                  {item.active ? (
                    <motion.span
                      layoutId="desktop-nav-active-pill"
                      transition={SPRING_SNAPPY}
                      className="hidden xl:block absolute inset-0 rounded-full bg-[var(--md-secondary-container)] -z-10 md-elevation-1"
                    />
                  ) : null}
                  <span
                    className={`relative flex items-center justify-center w-14 h-8 xl:w-auto xl:h-auto rounded-full transition-[background-color,color] duration-200 ${
                      item.active
                        ? "text-[var(--md-on-secondary-container)]"
                        : "group-hover:bg-[var(--md-surface-high)] xl:group-hover:bg-transparent"
                    }`}
                  >
                    {item.active ? (
                      <motion.span
                        layoutId="tablet-nav-active-pill"
                        transition={SPRING_SNAPPY}
                        className="xl:hidden absolute inset-0 rounded-full bg-[var(--md-secondary-container)] -z-10"
                      />
                    ) : null}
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
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                onClick={handleLogout}
                className="flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 min-h-[44px] px-2 xl:px-4 rounded-full text-xs xl:text-sm font-medium text-[var(--md-tertiary)] hover:bg-[var(--md-tertiary-container)]/65 transition-[background-color] duration-200 cursor-pointer"
              >
                <UserIcon className="w-5 h-5 shrink-0" />
                <span>{t.nav.logout}</span>
              </motion.button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="flex flex-col xl:flex-row items-center justify-center xl:justify-start gap-1 xl:gap-3 min-h-[44px] px-2 xl:px-4 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs xl:text-sm font-semibold hover:opacity-92 transition-[opacity] duration-200 md-elevation-1"
            >
              <UserIcon className="w-5 h-5 shrink-0" />
              <span>{t.nav.login}</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Top App Bar (All Devices) + GPU Scroll Reading Progress */}
      <header className="sticky top-0 z-20 md:pl-[88px] xl:pl-[236px] bg-[var(--md-surface)]/92 backdrop-blur-md border-b border-[var(--md-outline-variant)]/60">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 shrink">
            <Link
              href="/"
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
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              onClick={toggleLocale}
              aria-label={`${t.nav.language}: ${locale.toUpperCase()}`}
              className="inline-flex items-center gap-1 min-h-[44px] px-2.5 sm:px-3.5 rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/80 text-[11px] sm:text-xs font-semibold tracking-wide text-[var(--md-on-surface)] transition-[background-color,border-color] duration-200 cursor-pointer"
            >
              <GlobeIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--md-primary)] shrink-0" />
              <span className={locale === "id" ? "text-[var(--md-primary)] font-bold" : "opacity-60"}>
                ID
              </span>
              <span className="opacity-35">/</span>
              <span className={locale === "en" ? "text-[var(--md-primary)] font-bold" : "opacity-60"}>
                EN
              </span>
            </motion.button>

            {/* Theme Switcher (Light / Dark) */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={SPRING_SNAPPY}
              onClick={toggleTheme}
              aria-label={theme === "light" ? t.nav.themeDark : t.nav.themeLight}
              title={theme === "light" ? t.nav.themeDark : t.nav.themeLight}
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-[var(--md-surface-container)] hover:bg-[var(--md-surface-high)] border border-[var(--md-outline-variant)]/80 text-[var(--md-on-surface)] transition-[background-color,border-color] duration-200 cursor-pointer overflow-hidden"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  className="inline-flex"
                >
                  {theme === "light" ? (
                    <MoonIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                  ) : (
                    <SunIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--md-tertiary)]" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            {/* Mobile quick account button */}
            <div className="md:hidden">
              {user ? (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  onClick={handleLogout}
                  className="inline-flex items-center min-h-[44px] px-3 rounded-full bg-[var(--md-tertiary-container)] text-[var(--md-on-tertiary-container)] text-xs font-semibold cursor-pointer"
                >
                  {t.nav.logout}
                </motion.button>
              ) : (
                <Link
                  href="/auth"
                  className="inline-flex items-center min-h-[44px] px-3.5 rounded-full bg-[var(--md-primary)] text-[var(--md-on-primary)] text-xs font-semibold"
                >
                  {t.nav.login}
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* GPU-Only Scroll Progress Line */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progressScaleX }}
          className="h-[2.5px] w-full origin-left bg-[var(--md-primary)]/85"
        />
      </header>

      {/* Main Content Workspace */}
      <div className="flex-1 md:pl-[88px] xl:pl-[236px] pb-24 md:pb-12">
        {children}
      </div>

      {/* Mobile Material You Bottom Navigation Bar (< 768px) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[var(--md-surface-container)] border-t border-[var(--md-outline-variant)]/80 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className="flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-xl text-[11px] font-medium text-[var(--md-on-surface-variant)]"
              >
                <span
                  className={`relative flex items-center justify-center w-14 h-7 rounded-full transition-[color] duration-200 ${
                    item.active
                      ? "text-[var(--md-on-secondary-container)]"
                      : "text-[var(--md-on-surface-variant)]"
                  }`}
                >
                  {item.active ? (
                    <motion.span
                      layoutId="mobile-nav-active-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-full bg-[var(--md-secondary-container)] -z-10"
                    />
                  ) : null}
                  <Icon className="w-5 h-5" />
                </span>
                <span
                  className={`truncate max-w-full px-1 ${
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
