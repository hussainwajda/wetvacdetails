import { useEffect, useRef, useState } from "react";
import "./Preloader.css";

export default function Preloader({ onComplete }: { onComplete?: () => void }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const waveOffsetRef = useRef(0);

  const brand = "WET & VAC";
  const duration = 3600;

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const raw = Math.min(elapsed / duration, 1);
      let eased: number;
      if (raw < 0.1) eased = raw * 10 * 0.1;
      else if (raw > 0.9) eased = 0.9 + (raw - 0.9) * 10 * 0.1;
      else eased = 0.1 + (raw - 0.1);

      setProgress(Math.floor(Math.min(eased, 1) * 100));
      waveOffsetRef.current += 0.085;
      setPhase(waveOffsetRef.current);

      if (raw < 1) {
        rafRef.current = requestAnimationFrame(animate);
        return;
      }

      window.setTimeout(() => {
        setExiting(true);
        window.setTimeout(() => {
          setDone(true);
          onComplete?.();
        }, 900);
      }, 200);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [onComplete]);

  if (done) return null;

  const waveAmp = 5.2;
  const waveFreq = 2.6;
  const waveBaseY = 100 + waveAmp - (progress / 100) * (100 + waveAmp * 2);
  const getWaveY = (ratio: number) => {
    const primary = Math.sin(phase + ratio * Math.PI * 2 * waveFreq) * waveAmp;
    const secondary = Math.sin(phase * 1.7 - ratio * Math.PI * 2 * 1.25) * (waveAmp * 0.38);
    return waveBaseY + primary + secondary;
  };

  const polygonPoints = [`0% 100%`, `0% ${getWaveY(0)}%`];

  for (let i = 1; i <= 56; i += 1) {
    const ratio = i / 56;
    const x = ratio * 100;
    const y = getWaveY(ratio);
    polygonPoints.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  polygonPoints.push("100% 100%");
  const waveClip = `polygon(${polygonPoints.join(", ")})`;

  return (
    <div className={`preloader${exiting ? " preloader--exit" : ""}`}>
      <div className={`preloader__text-wrap${exiting ? " preloader__text-wrap--exit" : ""}`}>
        <span className="preloader__text preloader__text--base" aria-hidden="true">
          {brand}
        </span>
        <span
          className="preloader__text preloader__text--blue"
          style={{ clipPath: waveClip }}
          aria-hidden="true"
        >
          {brand}
        </span>
        <span className="preloader__sr">{brand}</span>
      </div>

      <div className={`preloader__counter${exiting ? " preloader__counter--exit" : ""}`}>
        <span className="preloader__loading-text">loading...</span>
        <span className="preloader__number">&nbsp;{progress} %</span>
      </div>
    </div>
  );
}
