import { useEffect, useRef } from "react";
import { useIsMobile } from "../../hooks/use-mobile";

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -100, y: -100 });
  const raf = useRef<number>(0);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) return;
    const cursor = cursorRef.current;
    if (!cursor) return;

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };

      const magnetTargets = document.querySelectorAll<HTMLElement>(
        "a, button, input, textarea, select, [role='button'], [data-magnetic]",
      );

      let magnetized = false;

      magnetTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 60) {
          magnetized = true;
          const pull = (60 - dist) / 60;
          pos.current = {
            x: e.clientX - dx * pull * 0.35,
            y: e.clientY - dy * pull * 0.35,
          };
        }
      });

      const isHovering =
        magnetized ||
        (e.target instanceof Element &&
          (e.target.closest("a") !== null ||
            e.target.closest("button") !== null ||
            e.target.closest("input") !== null ||
            e.target.closest("textarea") !== null ||
            e.target.closest("select") !== null ||
            e.target.closest("[role='button']") !== null));

      cursor.classList.toggle("expanded", isHovering);
    };

    const loop = () => {
      cursor.style.left = `${pos.current.x}px`;
      cursor.style.top = `${pos.current.y}px`;
      raf.current = requestAnimationFrame(loop);
    };

    document.addEventListener("mousemove", onMove);
    raf.current = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
    };
  }, [isMobile]);

  if (isMobile) return null;

  return <div id="custom-cursor" ref={cursorRef} />;
}
