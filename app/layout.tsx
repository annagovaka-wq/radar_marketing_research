import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Радар исследований о знакомствах",
  description: "Свежие исследования и данные о знакомствах, дейтинге и романтических отношениях.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <div className="site-shell">
          <header className="site-header">
            <a href="/" className="brand" aria-label="Радар исследований о знакомствах — на главную">
              <span className="brand-symbol" aria-hidden="true"><i /><b /></span>
              <span className="brand-word">РАДАР<span className="brand-sub">ЗНАКОМСТВА И ОТНОШЕНИЯ</span></span>
            </a>
            <nav aria-label="Основная навигация">
              <a href="/">Лента</a><a href="/trends">Тренды</a><a href="/about">Как устроен радар</a>
            </nav>
            <div className="header-chip">Исследовательская коллекция <span className="chip-star">✳</span></div>
          </header>
          <main>{children}</main>
          <footer className="site-footer"><span>РАДАР · ЗНАКОМСТВА И ОТНОШЕНИЯ</span><span>Данные, связи, вопросы.</span></footer>
        </div>
      </body>
    </html>
  );
}
