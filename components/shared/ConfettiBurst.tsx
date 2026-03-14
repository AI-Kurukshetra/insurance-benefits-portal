"use client";

import { useEffect, useMemo, useState } from "react";

export default function ConfettiBurst({ trigger }: { trigger: boolean }) {
  const [active, setActive] = useState(false);
  const pieces = useMemo(() => Array.from({ length: 20 }), []);

  useEffect(() => {
    if (!trigger) return;
    setActive(true);
    const timer = setTimeout(() => setActive(false), 1500);
    return () => clearTimeout(timer);
  }, [trigger]);

  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((_, idx) => (
        <span
          key={idx}
          className="absolute h-2 w-2 rounded-sm"
          style={{
            left: `${Math.random() * 100}%`,
            top: "-10px",
            backgroundColor: ["#38bdf8", "#f97316", "#a855f7", "#22c55e"][idx % 4],
            animation: `confettiFall ${900 + idx * 15}ms ease-out forwards`,
          }}
        />
      ))}
    </div>
  );
}
