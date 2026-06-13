import SectionHeading from "../../components/SectionHeading";
import { useScrollReveal } from "../../hooks/useScrollReveal";

const TESTIMONIALS = [
  { name: "Marcus T.", stars: 5, text: "These guys are legit. Showed up on time, my car looked brand new. Booking again for sure." },
  { name: "Jasmine R.", stars: 5, text: "Ceramic coating came out perfect. Three months later, still beading water like crazy." },
  { name: "Kevin S.", stars: 5, text: "Interior detail was insane. Car smells amazing, found crumbs I forgot existed. 10/10." },
];

export default function Testimonials() {
  const ref = useScrollReveal<HTMLDivElement>();

  return (
    <section className="testimonials-section">
      <div className="section-inner">
        <SectionHeading label="Client Words" title="WHAT DRIVERS" accent="SAY" />
        <div ref={ref} className="testimonial-grid">
          {TESTIMONIALS.map((testimonial, index) => (
            <article key={testimonial.name} className={`testimonial-card glass-card reveal reveal-delay-${index + 1}`}>
              <div className="stars" aria-label={`${testimonial.stars} star rating`}>
                {"★".repeat(testimonial.stars)}
              </div>
              <p>"{testimonial.text}"</p>
              <span>{testimonial.name}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
