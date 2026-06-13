import { motion, useSpring } from "motion/react";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { services } from "../../data/services";

export const SERVICES = services.map((service) => ({
  title: service.name,
  desc: service.shortDescription,
}));

export default function Services() {
  const headingRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const photoRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [preview, setPreview] = useState<{ src: string; alt: string; opacity: number }>({
    src: "",
    alt: "",
    opacity: 0,
  });

  const spring = {
    stiffness: 150,
    damping: 18,
    mass: 0.18,
  };

  const imagePos = {
    x: useSpring(0, spring),
    y: useSpring(0, spring),
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          }
        });
      },
      { threshold: 0.15 },
    );

    [headingRef.current, photoRef.current].forEach((el) => el && observer.observe(el));
    rowRefs.current.forEach((el) => el && observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const handleMove = (event: MouseEvent<HTMLElement>) => {
    if (!imageRef.current || !containerRef.current || window.innerWidth < 1024) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const relativeX = event.clientX - containerRect.left;
    const relativeY = event.clientY - containerRect.top;

    imagePos.x.set(relativeX - imageRef.current.offsetWidth / 2);
    imagePos.y.set(relativeY - imageRef.current.offsetHeight / 2);
  };

  const handlePreview = (src: string, alt: string, opacity: number) => {
    if (window.innerWidth < 1024) return;
    setPreview({ src, alt, opacity });
  };

  return (
    <section id="services" className="services-section services-section--rows">
      <div
        ref={containerRef}
        className="relative"
        style={{ paddingLeft: "clamp(24px, 6vw, 80px)", paddingRight: "clamp(24px, 6vw, 80px)" }}
      >
        <div ref={headingRef} className="reveal-up mb-12">
          <p className="section-label text-left">What We Offer</p>
          <h2 className="bebas text-[var(--text-primary)]" style={{ fontSize: "clamp(48px, 7vw, 96px)", lineHeight: 1 }}>
            OUR SERVICES
          </h2>
        </div>

        <div>
          {services.map((service, index) => (
            <Link
              key={service.slug}
              to={`/services/${service.slug}`}
              ref={(el) => {
                rowRefs.current[index] = el;
              }}
              className="service-row reveal-up block"
              onMouseEnter={() => handlePreview(service.heroImage, service.name, 1)}
              onMouseMove={handleMove}
              onMouseLeave={() => handlePreview(service.heroImage, service.name, 0)}
              style={{
                transitionDelay: `${index * 80}ms`,
              }}
            >
              <div className="flex items-center justify-between gap-6 py-6">
                <div className="flex min-w-0 items-baseline gap-5">
                  <span className="service-num">{service.num}</span>
                  <span className="bebas service-name text-[var(--text-primary)]" style={{ fontSize: "clamp(24px, 3vw, 36px)" }}>
                    {service.name}
                  </span>
                </div>

                <div className="hidden h-px flex-1 bg-[var(--bg-card)] md:block" style={{ minWidth: "40px" }} />

                <div className="flex items-center gap-6">
                  <p className="hidden text-right md:block service-short">
                    {service.shortDescription}
                  </p>
                  <span className="service-arrow">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <motion.img
          ref={imageRef}
          src={preview.src}
          alt={preview.alt}
          className="pointer-events-none absolute left-0 top-0 hidden h-[240px] w-[320px] rounded-[20px] border border-[rgba(0,170,255,0.28)] object-cover shadow-[0_24px_60px_rgba(0,0,0,0.45)] lg:block"
          style={{
            x: imagePos.x,
            y: imagePos.y,
            opacity: preview.opacity,
          }}
        />
      </div>

      <div ref={photoRef} className="reveal-scale mt-16 relative services-photo-band">
        <img
          src="https://images.unsplash.com/photo-1596125099792-3917bf2d8095?auto=format&fit=crop&w=2000&q=80"
          alt="Mobile detailing finish"
          className="h-full w-full object-cover"
        />
        <div className="services-photo-overlay">
          <p className="bebas text-center text-[var(--text-primary)]" style={{ fontSize: "clamp(28px, 4vw, 56px)", letterSpacing: "0.08em" }}>
            Every car. Every time. Dripping clean.
          </p>
        </div>
      </div>
    </section>
  );
}
