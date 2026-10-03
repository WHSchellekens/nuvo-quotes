import type { Metadata } from "next";
import { Bangers, Comic_Neue } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const bangers = Bangers({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const comic = Comic_Neue({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Nuvo Quotes!",
  description: "De mooiste, domste en beste uitspraken van de vereniging. Stem op je favoriet!",
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💬</text></svg>" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${bangers.variable} ${comic.variable}`}>
      <body>
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">
          Gemaakt met 💖, 🍺 en een gezonde dosis leedvermaak · Nuvo Quotes
        </footer>
      </body>
    </html>
  );
}
