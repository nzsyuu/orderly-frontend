import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Providers } from "@/app/providers";
import "./globals.css";

// Archivo variável (peso + largura): uma família só, com a largura
// fazendo o papel de "display" nos números e títulos condensados.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Orderly Custom Rigs - Montagem de PCs sob encomenda",
  description:
    "Monte seu PC sob encomenda com bancada ESD, testes de burn-in e entrega para todo o Brasil.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`dark bg-background ${archivo.variable}`}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
