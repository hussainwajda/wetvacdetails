import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHeading from "../../components/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

const REASONS = [
  {
    img: "/assets/reasons/mobile-service.png",
    alt: "Mobile detailing van at a driveway",
    title: "We Come to You",
    desc: "100% mobile. No drop-off, no waiting rooms. We detail at your location.",
  },
  {
    img: "/assets/reasons/pro-products.png",
    alt: "Professional grade detailing products",
    title: "Pro-Grade Products",
    desc: "We only use professional detailing chemicals and tools built for serious results.",
  },
  {
    img: "/assets/reasons/attention-detail.png",
    alt: "Detailer polishing car door jamb close up",
    title: "Obsessive Attention",
    desc: "Door jambs, vents, stitching, trim lines. Nothing gets missed.",
  },
  {
    img: "/assets/reasons/before-after-result.png",
    alt: "Car before and after detailing comparison",
    title: "Visible Results",
    desc: "Before and after every job. You will see and feel the difference.",
  },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(headingRef.current, {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: headingRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      rowRefs.current.forEach((row, index) => {
        if (!row) return;

        const isFlipped = index % 2 !== 0;
        const imgWrap = row.querySelector(".reason-image-wrap");
        const copy = row.querySelector(".reason-copy");
        const number = row.querySelector(".reason-number");
        const heading = row.querySelector("h3");
        const para = row.querySelector("p");

        gsap.from(imgWrap, {
          x: isFlipped ? 80 : -80,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: row,
            start: "top 78%",
            toggleActions: "play none none none",
          },
        });

        gsap.from(copy, {
          x: isFlipped ? -60 : 60,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: row,
            start: "top 78%",
            toggleActions: "play none none none",
          },
        });

        gsap.from([number, heading, para], {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "power2.out",
          delay: 0.2,
          scrollTrigger: {
            trigger: row,
            start: "top 75%",
            toggleActions: "play none none none",
          },
        });

        gsap.to(imgWrap, {
          yPercent: -12,
          ease: "none",
          scrollTrigger: {
            trigger: row,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.5,
          },
        });

        if (imgWrap) {
          const handleMouseEnter = () => {
            gsap.to(imgWrap, {
              scale: 1.03,
              duration: 0.4,
              ease: "power2.out",
            });
          };
          const handleMouseLeave = () => {
            gsap.to(imgWrap, {
              scale: 1,
              duration: 0.4,
              ease: "power2.inOut",
            });
          };

          imgWrap.addEventListener("mouseenter", handleMouseEnter);
          imgWrap.addEventListener("mouseleave", handleMouseLeave);
        }
      });

      rowRefs.current.forEach((row, index) => {
        if (!row) return;
        const numEl = row.querySelector(".reason-number");
        if (!numEl) return;
        const target = index + 1;

        ScrollTrigger.create({
          trigger: row,
          start: "top 80%",
          onEnter: () => {
            gsap.fromTo(
              numEl,
              { textContent: "00" },
              {
                textContent: `0${target}`,
                duration: 0.6,
                ease: "power1.in",
                snap: { textContent: 1 },
                delay: 0.3,
              },
            );
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="why-section" ref={sectionRef}>
      <div className="section-inner">
        <div ref={headingRef}>
          <SectionHeading
            label="Why Choose Us"
            title="MOBILE DETAILING"
            accent="DONE RIGHT"
            subtitle="Built for Chicago &amp; Bergen County drivers who want premium detailing without rearranging their day."
          />
        </div>

        <div className="reason-list">
          {REASONS.map((reason, index) => (
            <article
              key={reason.title}
              ref={(el) => {
                rowRefs.current[index] = el;
              }}
              className={`reason-row ${index % 2 ? "is-flipped" : ""}`}
            >
              <div className="reason-image-wrap">
                <img
                  src={reason.img}
                  alt={reason.alt}
                  className="reason-image"
                  loading="lazy"
                  draggable={false}
                />
                <div className="reason-image-overlay" />
              </div>

              <div className="reason-copy">
                <span className="reason-number">0{index + 1}</span>
                <h3>{reason.title}</h3>
                <p>{reason.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
