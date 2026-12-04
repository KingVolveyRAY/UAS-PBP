import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getSessionUser } from "@/lib/auth";
import { AppProvider } from "@/components/AppProvider";
import { LenisProvider } from "@/components/LenisProvider";
import { AppShell } from "@/components/AppShell";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pustaka FST | Digital Repository Fakultas Sains dan Teknologi",
  description:
    "Platform Digital Repository Fakultas Sains dan Teknologi untuk menyimpan, menelusuri, dan membaca dokumen akademik PDF secara langsung.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sessionUser = await getSessionUser();

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${newsreader.variable} ${jakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('fst_theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}var l=localStorage.getItem('fst_locale');if(l==='en'||l==='id'){document.documentElement.lang=l;}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased">
        <AppProvider
          initialUser={
            sessionUser
              ? {
                  id: sessionUser.id,
                  name: sessionUser.name,
                  email: sessionUser.email,
                  role: sessionUser.role,
                  programStudi: sessionUser.programStudi,
                }
              : null
          }
        >
          <LenisProvider>
            <AppShell>{children}</AppShell>
          </LenisProvider>
        </AppProvider>
      </body>
    </html>
  );
}
