import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHeading from "../../components/SectionHeading";
import BeforeAfterSlider from "../../components/BeforeAfterSlider/BeforeAfterSlider";

gsap.registerPlugin(ScrollTrigger);

const PAIRS = [
  { before: "/assets/before-after/b1.png", after: "/assets/before-after/a1.png", label: "Exterior Reset" },
  { before: "/assets/before-after/b2.png", after: "/assets/before-after/a2.png", label: "Interior Revival" },
  { before: "/assets/before-after/b3.png", after: "/assets/before-after/a3.png", label: "Paint Decontamination" },
  { before: "/assets/before-after/b4.png", after: "/assets/before-after/a4.png", label: "Ceramic Coating Finish" },
  { before: "/assets/before-after/b5.png", after: "/assets/before-after/a5.png", label: "Wheel & Tire Detail" },
  { before: "/assets/before-after/b6.png", after: "/assets/before-after/a6.png", label: "Full Detail Package" },
];

export default function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: headingRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      const cards = gridRef.current?.querySelectorAll(".gallery-slider-wrap");
      if (cards) {
        gsap.from(cards, {
          y: 60,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          stagger: {
            amount: 0.6,
            from: "start",
          },
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 80%",
            toggleActions: "play none none none",
          },
        });
      }

      gsap.from(".insta-cta", {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".insta-cta",
          start: "top 90%",
          toggleActions: "play none none none",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="gallery" className="gallery-section" ref={sectionRef}>
      <div className="section-inner">
        <div ref={headingRef}>
          <SectionHeading
            label="The Results"
            title="BEFORE &"
            accent="AFTER"
            subtitle="Real work. Real transformations. Bergen County's go-to mobile detail."
          />
        </div>

        <div className="gallery-grid gallery-slider-grid" ref={gridRef}>
          {PAIRS.map((pair) => (
            <div key={pair.label} className="gallery-slider-wrap">
              <BeforeAfterSlider
                beforeSrc={pair.before}
                afterSrc={pair.after}
                beforeAlt={`Before - ${pair.label}`}
                afterAlt={`After - ${pair.label}`}
                label={pair.label}
              />
            </div>
          ))}
        </div>

        <div className="insta-cta">
          <p>See more transformations on Instagram</p>
          <a
            href="https://www.instagram.com/wetvacdetails"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
          >
            @wetvacdetails
          </a>
        </div>
      </div>
    </section>
  );
}
