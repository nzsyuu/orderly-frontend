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
  title: "Orderly Pharma - Farmácia de Manipulação",
  description:
    "Fórmulas manipuladas com rastreabilidade de lotes, supervisão do Farmacêutico RT e entrega com transporte térmico em Natal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`light bg-background ${archivo.variable}`}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
