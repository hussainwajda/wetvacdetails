import { useCallback, useEffect, useRef, useState } from "react";
import "./BeforeAfterSlider.css";

interface Props {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt?: string;
  afterAlt?: string;
  label: string;
}

export default function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeAlt = "Before detailing",
  afterAlt = "After detailing",
  label,
}: Props) {
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const calcPosition = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clientX - rect.left;
    const clamped = Math.max(4, Math.min(96, (x / rect.width) * 100));
    setPosition(clamped);
  }, []);

  const onMouseDown = (event: React.MouseEvent) => {
    event.preventDefault();
    setIsDragging(true);
    setHasInteracted(true);
  };

  useEffect(() => {
    const onMouseMove = (event: MouseEvent) => {
      if (!isDragging) return;
      calcPosition(event.clientX);
    };
    const onMouseUp = () => setIsDragging(false);

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [isDragging, calcPosition]);

  const onTouchStart = () => {
    setIsDragging(true);
    setHasInteracted(true);
  };

  useEffect(() => {
    const onTouchMove = (event: TouchEvent) => {
      if (!isDragging) return;
      event.preventDefault();
      calcPosition(event.touches[0].clientX);
    };
    const onTouchEnd = () => setIsDragging(false);

    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [isDragging, calcPosition]);

  const onContainerClick = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest(".slider-handle")) return;
    calcPosition(event.clientX);
    setHasInteracted(true);
  };

  return (
    <div
      className={`ba-slider ${isDragging ? "is-dragging" : ""}`}
      ref={containerRef}
      onClick={onContainerClick}
      aria-label={`Before and after slider: ${label}`}
    >
      <div className="ba-after">
        <img src={afterSrc} alt={afterAlt} draggable={false} />
      </div>

      <div className="ba-before" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img src={beforeSrc} alt={beforeAlt} draggable={false} />
      </div>

      <div className="slider-divider" style={{ left: `${position}%` }} />

      <div
        className={`slider-handle ${isDragging ? "is-active" : ""}`}
        style={{ left: `${position}%` }}
        onMouseDown={onMouseDown}
        onTouchStart={onTouchStart}
        role="slider"
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            setPosition((current) => Math.max(4, current - 2));
            setHasInteracted(true);
          }
          if (event.key === "ArrowRight") {
            setPosition((current) => Math.min(96, current + 2));
            setHasInteracted(true);
          }
        }}
      >
        <svg viewBox="0 0 24 24" className="handle-icon" aria-hidden="true">
          <path d="M8 5L1 12L8 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M16 5L23 12L16 19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      </div>

      <span className="ba-label ba-label--before">BEFORE</span>
      <span className="ba-label ba-label--after">AFTER</span>
      <span className="ba-card-label">{label}</span>
      <img src="/logo.png" alt="Wet & Vac Logo Watermark" className="d-block ba-watermark" draggable={false} />
      {!hasInteracted && <div className="ba-hint" />}
    </div>
  );
}
