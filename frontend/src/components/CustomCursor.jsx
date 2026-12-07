import { useEffect, useState } from "react";

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const onMove = (e) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      className="cravely-cursor"
      style={{ left: pos.x, top: pos.y }}
      aria-hidden="true"
    >
      <img src="/images/cursor-pizza.png" alt="" draggable={false} />
    </div>
  );
}
