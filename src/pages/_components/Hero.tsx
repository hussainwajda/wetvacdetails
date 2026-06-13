import DripDivider from "../../components/DripDivider";
import { useEffect, useRef } from "react";

const scrollTo = (selector: string) => {
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(target, { offset: -88 });
    return;
  }
  target.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let frameId = 0;

    const updateParallax = () => {
      if (!videoRef.current) return;
      const offset = Math.min(window.scrollY * 0.22, window.innerHeight * 0.22);
      videoRef.current.style.transform = `translate3d(0, ${offset}px, 0) scale(1.12)`;
    };

    const requestUpdate = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, []);

  return (
    <section className="hero">
      <div className="hero-bg">
        <video
          ref={videoRef}
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source src="/bg-video.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="hero-content">
        <span className="hero-badge">Chicago, IL &amp; Bergen County, NJ</span>
        <h1>
          TURNING DIRTY INTO
          <span className="hero-accent">DRIPPING CLEAN</span>
        </h1>
        <p>Premium mobile car detailing. We come to you. No shop. No hassle. Just results.</p>
        <div className="hero-cta">
          <button type="button" className="btn-primary" onClick={() => scrollTo("#contact")}>
            Book Now
          </button>
          <button type="button" className="btn-ghost" onClick={() => scrollTo("#services")}>
            See Services
          </button>
        </div>
        <div className="hero-stats">
          <div>
            <strong>100+</strong>
            <span>Cars Detailed</span>
          </div>
          <div>
            <strong>5</strong>
            <span>Rated Service</span>
          </div>
          <div>
            <strong>7 Days</strong>
            <span>By Appointment</span>
          </div>
        </div>
      </div>
      <DripDivider toColor="var(--bg-surface)" />
    </section>
  );
}
