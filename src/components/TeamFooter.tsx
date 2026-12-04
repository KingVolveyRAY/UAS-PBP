"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { TEAM_MEMBERS } from "@/lib/constants";
import { useApp } from "./AppProvider";
import { WordRevealHeading } from "./WordRevealHeading";
import { BrandMark, TeamIcon } from "./Icons";

export function TeamFooter() {
  const { locale, t } = useApp();

  return (
    <footer className="border-t border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-low)] mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-12">
        <div id="team" className="scroll-mt-20 mb-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--md-primary)] mb-2">
            <TeamIcon className="w-4 h-4" />
            <span>{t.footer.courseName}</span>
          </div>
          <WordRevealHeading
            as="h2"
            text={t.team.heading}
            className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--md-on-surface)]"
          />
          <p className="mt-2 text-sm text-[var(--md-on-surface-variant)] max-w-2xl">
            {t.team.subtitle}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {TEAM_MEMBERS.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                whileHover={{ y: -2 }}
                className="rounded-[20px] bg-[var(--md-surface)] border border-[var(--md-outline-variant)]/80 p-5 flex items-start gap-3.5"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] font-mono text-sm font-bold shrink-0">
                  {member.order}
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold text-[var(--md-on-surface)] text-base">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--md-on-surface-variant)]">
                    {locale === "id" ? member.roleId : member.roleEn}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--md-outline-variant)]/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark className="w-7 h-7 text-[var(--md-primary)]" />
            <div>
              <div className="font-serif font-semibold text-[var(--md-on-surface)]">
                {t.brand.name}
              </div>
              <p className="text-xs text-[var(--md-on-surface-variant)] max-w-md">
                {t.footer.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-[var(--md-on-surface-variant)]">
            <Link href="/" className="hover:text-[var(--md-primary)] py-1">
              {t.nav.catalog}
            </Link>
            <Link href="/library" className="hover:text-[var(--md-primary)] py-1">
              {t.nav.library}
            </Link>
            <Link href="/manage" className="hover:text-[var(--md-primary)] py-1">
              {t.nav.manage}
            </Link>
            <Link href="/auth" className="hover:text-[var(--md-primary)] py-1">
              {t.nav.login}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
