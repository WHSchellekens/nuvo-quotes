// Handgetekende-achtige clip art als inline SVG. Geen externe plaatjes nodig.

type P = { className?: string; color?: string; size?: number; style?: React.CSSProperties };

export function Balloon({ className, color = "#ff5fa2", size = 70, style }: P) {
  return (
    <svg className={className} style={style} width={size} height={size * 1.8} viewBox="0 0 60 108" aria-hidden>
      <path d="M30 4C14 4 4 17 4 32c0 18 14 32 26 36 12-4 26-18 26-36C56 17 46 4 30 4Z" fill={color} stroke="#111" strokeWidth="3" />
      <path d="M18 18c3-5 8-7 12-7" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".8" />
      <path d="M25 68l5 6 5-6z" fill={color} stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M30 74c-6 8 6 12 0 20s4 10 0 14" stroke="#111" strokeWidth="2" fill="none" />
    </svg>
  );
}

export function Burst({ className, color = "#ffd23f", size = 120, style, children }: P & { children?: React.ReactNode }) {
  const pts: string[] = [];
  const n = 14;
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 48 : 34;
    const a = (Math.PI * i) / n;
    pts.push(`${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`);
  }
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 100 100" aria-hidden={!children}>
      <polygon points={pts.join(" ")} fill={color} stroke="#111" strokeWidth="3" strokeLinejoin="round" />
      {children}
    </svg>
  );
}

export function Star({ className, color = "#ffd23f", size = 40, style }: P) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 50 50" aria-hidden>
      <path d="M25 3l6 15 16 1-12 10 4 16-14-9-14 9 4-16L3 19l16-1z" fill={color} stroke="#111" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

export function Megaphone({ className, size = 90, style }: P) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <path d="M14 40h14l40-22v64L28 60H14z" fill="#36c5f0" stroke="#111" strokeWidth="4" strokeLinejoin="round" />
      <rect x="6" y="38" width="12" height="24" rx="4" fill="#ff5fa2" stroke="#111" strokeWidth="4" />
      <path d="M30 60l6 22h12l-6-18" fill="#ffd23f" stroke="#111" strokeWidth="4" strokeLinejoin="round" />
      <path d="M78 34l12-8M80 50h14M78 66l12 8" stroke="#111" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function Trophy({ className, size = 90, style }: P) {
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <path d="M28 10h44v24c0 14-10 24-22 24S28 48 28 34z" fill="#ffd23f" stroke="#111" strokeWidth="4" />
      <path d="M28 18H12c0 16 8 22 18 22M72 18h16c0 16-8 22-18 22" fill="none" stroke="#111" strokeWidth="4" />
      <path d="M44 58h12v14H44z" fill="#ffd23f" stroke="#111" strokeWidth="4" />
      <path d="M30 72h40v16H30z" fill="#ff8c42" stroke="#111" strokeWidth="4" />
      <path d="M40 22l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff" stroke="#111" strokeWidth="2" transform="translate(6 2)" />
    </svg>
  );
}

export function Squiggle({ className, color = "#111", style }: P) {
  return (
    <svg className={className} style={style} width="160" height="24" viewBox="0 0 160 24" aria-hidden>
      <path d="M4 12c10-12 20 12 30 0s20 12 30 0 20 12 30 0 20 12 30 0 20 12 30 0" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Confetti({ className }: { className?: string }) {
  const bits = [
    ["#ff5fa2", 8, 10, 20], ["#36c5f0", 70, 30, -30], ["#ffd23f", 30, 70, 45], ["#7bd389", 85, 80, 10],
    ["#b388ff", 50, 15, -10], ["#ff8c42", 15, 50, 60], ["#5ee7df", 60, 60, -50],
  ] as const;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden preserveAspectRatio="none">
      {bits.map(([c, x, y, r], i) => (
        <rect key={i} x={x} y={y} width="7" height="3" fill={c} transform={`rotate(${r} ${x} ${y})`} />
      ))}
    </svg>
  );
}
