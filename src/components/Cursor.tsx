import { useEffect, useRef } from "react";
import "./styles/Cursor.css";

// Petit point lime qui suit la souris avec un léger retard ; il disparaît
// au survol des éléments marqués data-cursor="disable" (liens, boutons).
const Cursor = () => {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || window.matchMedia("(pointer: coarse)").matches) return;

    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let frame = 0;

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onOver = (e: MouseEvent) => {
      const hit = (e.target as Element | null)?.closest?.('[data-cursor="disable"], a, button, input, textarea');
      cursor.classList.toggle("cursor-disable", Boolean(hit));
    };
    const loop = () => {
      pos.x += (mouse.x - pos.x) / 5;
      pos.y += (mouse.y - pos.y) / 5;
      cursor.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      frame = requestAnimationFrame(loop);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
    };
  }, []);

  return <div className="cursor-main" ref={cursorRef} aria-hidden="true"></div>;
};

export default Cursor;
