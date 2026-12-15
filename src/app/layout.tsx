import { Suspense, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Anton, Archivo, JetBrains_Mono } from "next/font/google";
import { AtmosphereProvider } from "@/components/AtmosphereProvider";
import { CanDefs } from "@/components/CanIllustration";
import { CursorDot } from "@/components/CursorDot";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileDock } from "@/components/MobileDock";
import { MenuProvider, MobileMenu } from "@/components/MobileMenu";
import { NAV, SITE } from "@/data/copy";
import { HERO_ENTRY_SCRIPT } from "@/data/story";
import "./globals.css";

const anton = Anton({
  variable: "--font-anton",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const archivo = Archivo({
  variable: "--font-archivo",
  weight: ["400", "600", "800"],
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  weight: "500",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: SITE.name, template: `%s · ${SITE.shortName}` },
  description: SITE.description,
  authors: [{ name: SITE.author }],
  // TODO(publicação): remover noindex depois de verificar a permissão de uso das fotos oficiais.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    title: SITE.name,
    description: SITE.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#060806",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
  modal,
}: {
  children: ReactNode;
  /** Slot @modal: detalhe do produto em painel (rota interceptada). */
  modal: ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${anton.variable} ${archivo.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: HERO_ENTRY_SCRIPT }} />
      </head>
      <body>
        <CanDefs />
        <a
          href="#conteudo"
          className="fixed top-2 left-2 z-100 -translate-y-[200%] rounded-pill bg-accent px-5 py-3 text-sm font-extrabold text-on uppercase focus:translate-y-0"
        >
          {NAV.skip}
        </a>
        <AtmosphereProvider>
          <MenuProvider>
            <div className="fixed inset-x-0 top-0 z-40">
              {/* usePathname() precisa de Suspense em rota que não é pré-renderizada (linha inexistente). */}
              <Suspense fallback={null}>
                <Header />
              </Suspense>
            </div>
            <Suspense fallback={null}>
              <MobileDock />
            </Suspense>
            <MobileMenu />
          </MenuProvider>
          <CursorDot label={NAV.cursor} />
        </AtmosphereProvider>
        <main id="conteudo" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        {modal}
      </body>
    </html>
  );
}
