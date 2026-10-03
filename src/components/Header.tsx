"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Balloon, Star } from "./Doodles";

const NAV = [
  { href: "/", label: "💬 Quotes" },
  { href: "/top", label: "🏆 Top 5" },
  { href: "/stats", label: "📊 Stats" },
];

export function Header() {
  const path = usePathname();
  return (
    <header className="site-header">
      <Balloon className="float float-a" color="#ff5fa2" size={46} />
      <Balloon className="float float-b" color="#36c5f0" size={38} />
      <Balloon className="float float-c" color="#7bd389" size={42} />
      <Star className="spin star-a" size={34} />
      <Link href="/" className="logo">
        <span className="logo-bubble">NUVO</span>
        <span className="logo-text">QUOTES!</span>
      </Link>
      <p className="tagline">Wat er gezegd wordt, blijft voor altijd hier. Sorry. 🙊</p>
      <nav className="nav">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className={`nav-btn ${path === n.href ? "active" : ""}`}>
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
