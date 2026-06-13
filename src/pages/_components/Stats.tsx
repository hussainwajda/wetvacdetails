import DripDivider from "../../components/DripDivider";
import SectionHeading from "../../components/SectionHeading";
import { useScrollReveal } from "../../hooks/useScrollReveal";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";

const STEPS = [
  { num: "01", title: "Book", desc: "DM @wetvacdetails on Instagram or call/text 708-797-0484." },
  { num: "02", title: "We Come to You", desc: "Our mobile unit arrives at your home, office, or wherever you park." },
  { num: "03", title: "Detail Magic", desc: "Professional-grade products. Expert hands. Every inch treated." },
  { num: "04", title: "Drive Off Clean", desc: "Spotless, protected, and dripping fresh. Every single time." },
];

export default function Stats() {
  const ref = useScrollReveal<HTMLDivElement>();
  const sectionRef = useRef<HTMLElement>(null);
  const [animateTimeline, setAnimateTimeline] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimateTimeline(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section
        id="process"
        ref={sectionRef}
        className={`process-section ${animateTimeline ? "timeline-animate" : ""}`}
      >
        <div className="section-inner">
          <SectionHeading
            label="How It Works"
            title="THE"
            accent="PROCESS"
            subtitle="Simple booking, mobile service, professional results at your location."
          />
          <div ref={ref} className="process-timeline">
            <div className="process-line" aria-hidden="true">
              <span />
            </div>
            {STEPS.map((step, index) => (
              <div
                key={step.num}
                className={`process-card reveal reveal-delay-${index + 1}`}
                style={{ "--step-index": index } as CSSProperties}
              >
                <span className="step-number">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <DripDivider flip toColor="var(--bg-primary)" />
    </>
  );
}
