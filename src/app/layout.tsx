import type { Metadata, Viewport } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--fonte-space-grotesk",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--fonte-dm-sans",
});

export const metadata: Metadata = {
  title: { default: "Horas Complementares", template: "%s · Horas Complementares" },
  description: "Organize suas atividades complementares, guarde seus certificados e acompanhe quanto falta para fechar as horas do curso.",
  authors: [{ name: "Brenda Paiva" }],
};

export const viewport: Viewport = {
  themeColor: "#20202b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${spaceGrotesk.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
