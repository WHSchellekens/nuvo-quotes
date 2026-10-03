import { colorFor, faceFor } from "@/lib/fun";

export function Avatar({ name, size = 56 }: { name: string; size?: number }) {
  return (
    <span
      className="avatar"
      style={{ background: colorFor(name), width: size, height: size, fontSize: size * 0.55 }}
      title={name}
      aria-hidden
    >
      {faceFor(name)}
    </span>
  );
}
