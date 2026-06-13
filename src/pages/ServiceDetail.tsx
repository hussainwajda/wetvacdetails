import { ArrowLeft, ArrowRight, Check, Clock3, Shield, Sparkles } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import CustomCursor from "./_components/CustomCursor";
import { services, servicesBySlug } from "../data/services";
import NotFound from "./NotFound";

export default function ServiceDetail() {
  const { slug } = useParams<{ slug: string }>();
  const service = slug ? servicesBySlug[slug] : undefined;

  useEffect(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [slug]);

  if (!service) {
    return <NotFound />;
  }

  const relatedServices = services.filter((item) => item.slug !== service.slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#080808] text-[#FFFFFF] overflow-x-hidden">
      <CustomCursor />
      <section className="relative isolate overflow-hidden border-b border-[#1a1a1a]">
        <div className="absolute inset-0">
          <img
            src={service.heroImage}
            alt={service.name}
            className="h-full w-full object-cover"
            style={{ opacity: 0.28 }}
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,10,0.2),rgba(10,10,10,0.92)_60%,#080808_100%)]" />
        </div>

        <div
          className="relative z-10"
          style={{
            paddingLeft: "clamp(24px, 6vw, 80px)",
            paddingRight: "clamp(24px, 6vw, 80px)",
            paddingTop: "120px",
            paddingBottom: "88px",
          }}
        >
          <div className="mb-12 flex flex-wrap items-center justify-between gap-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 border border-[#303030] px-4 py-3 text-[#9c9c9c] transition-colors hover:border-[#00AAFF] hover:text-[#FFFFFF]"
              style={{ fontFamily: "'Outfit', sans-serif", fontSize: "12px", letterSpacing: "0.12em", textTransform: "uppercase" }}
            >
              <ArrowLeft size={14} />
              Back To Home
            </Link>
            <a
              href="/#contact"
              className="inline-flex items-center gap-2 bg-[#00AAFF] px-5 py-3 text-[#080808] transition-colors hover:bg-[#00E5FF]"
              style={{ fontFamily: "'Outfit', sans-serif", fontSize: "12px", letterSpacing: "0.12em", textTransform: "uppercase" }}
            >
              Book This Service
              <ArrowRight size={14} />
            </a>
          </div>

          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] lg:items-end">
            <div className="max-w-4xl">
              <p
                style={{
                  fontFamily: "'Outfit', sans-serif",
                  fontSize: "11px",
                  color: "#00AAFF",
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  marginBottom: "14px",
                }}
              >
                {service.eyebrow}
              </p>
              <h1
                className="bebas text-[#FFFFFF]"
                style={{ fontSize: "clamp(56px, 11vw, 148px)", lineHeight: 0.9 }}
              >
                {service.name}
              </h1>
              <p
                className="mt-6 max-w-2xl"
                style={{ fontFamily: "'Outfit', sans-serif", fontSize: "18px", color: "#b9b9b9", lineHeight: 1.75 }}
              >
                {service.intro}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              <div className="border border-[#1d1d1d] bg-[rgba(255,255,255,0.02)] p-5 backdrop-blur-sm">
                <div className="mb-3 flex items-center gap-3 text-[#00AAFF]">
                  <Clock3 size={16} />
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase" }}>
                    Duration
                  </span>
                </div>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "15px", color: "#d0d0d0", lineHeight: 1.7 }}>
                  {service.duration}
                </p>
              </div>
              <div className="border border-[#1d1d1d] bg-[rgba(255,255,255,0.02)] p-5 backdrop-blur-sm">
                <div className="mb-3 flex items-center gap-3 text-[#00AAFF]">
                  <Shield size={16} />
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase" }}>
                    Ideal For
                  </span>
                </div>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "15px", color: "#d0d0d0", lineHeight: 1.7 }}>
                  {service.idealFor}
                </p>
              </div>
              <div className="border border-[#1d1d1d] bg-[rgba(255,255,255,0.02)] p-5 backdrop-blur-sm">
                <div className="mb-3 flex items-center gap-3 text-[#00AAFF]">
                  <Sparkles size={16} />
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase" }}>
                    Pricing
                  </span>
                </div>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "15px", color: "#d0d0d0", lineHeight: 1.7 }}>
                  {service.priceNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        style={{
          paddingLeft: "clamp(24px, 6vw, 80px)",
          paddingRight: "clamp(24px, 6vw, 80px)",
          paddingTop: "84px",
          paddingBottom: "84px",
        }}
      >
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
          <div>
            <p
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: "11px",
                color: "#00AAFF",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                marginBottom: "14px",
              }}
            >
              Service Overview
            </p>
            <p
              className="max-w-3xl"
              style={{ fontFamily: "'Outfit', sans-serif", fontSize: "16px", color: "#b9b9b9", lineHeight: 1.85 }}
            >
              {service.longDescription}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {service.highlights.map((highlight) => (
              <div key={highlight} className="border border-[#1c1c1c] bg-[#111] p-5">
                <div className="mb-3 flex items-center gap-3 text-[#00AAFF]">
                  <Check size={14} />
                  <span style={{ fontFamily: "'Outfit', sans-serif", fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase" }}>
                    Highlight
                  </span>
                </div>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "15px", color: "#cbcbcb", lineHeight: 1.75 }}>
                  {highlight}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="grid gap-px bg-[#1a1a1a] md:grid-cols-3"
        style={{
          marginLeft: "clamp(24px, 6vw, 80px)",
          marginRight: "clamp(24px, 6vw, 80px)",
        }}
      >
        {service.gallery.map((image, index) => (
          <div key={image} className="bg-[#080808]">
            <img
              src={image}
              alt={`${service.name} preview ${index + 1}`}
              className="h-[280px] w-full object-cover md:h-[360px]"
            />
          </div>
        ))}
      </section>

      <section
        className="grid gap-10 lg:grid-cols-2"
        style={{
          paddingLeft: "clamp(24px, 6vw, 80px)",
          paddingRight: "clamp(24px, 6vw, 80px)",
          paddingTop: "84px",
          paddingBottom: "84px",
        }}
      >
        <div className="border border-[#1d1d1d] bg-[#101010] p-8">
          <p
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "11px",
              color: "#00AAFF",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              marginBottom: "20px",
            }}
          >
            Our Process
          </p>
          <div className="space-y-5">
            {service.process.map((step, index) => (
              <div key={step} className="border-b border-[#1f1f1f] pb-5 last:border-b-0 last:pb-0">
                <p
                  style={{ fontFamily: "'Outfit', sans-serif", fontSize: "11px", color: "#5d5d5d", letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: "10px" }}
                >
                  Step {index + 1}
                </p>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "15px", color: "#d2d2d2", lineHeight: 1.8 }}>
                  {step}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#1d1d1d] bg-[#111] p-8">
          <p
            style={{
              fontFamily: "'Outfit', sans-serif",
              fontSize: "11px",
              color: "#00AAFF",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              marginBottom: "20px",
            }}
          >
            What You Can Expect
          </p>
          <div className="space-y-5">
            {service.outcomes.map((outcome) => (
              <div key={outcome} className="flex gap-4 border-b border-[#1f1f1f] pb-5 last:border-b-0 last:pb-0">
                <span className="mt-1 text-[#00AAFF]">
                  <Check size={16} />
                </span>
                <p style={{ fontFamily: "'Outfit', sans-serif", fontSize: "15px", color: "#d2d2d2", lineHeight: 1.8 }}>
                  {outcome}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          paddingLeft: "clamp(24px, 6vw, 80px)",
          paddingRight: "clamp(24px, 6vw, 80px)",
          paddingBottom: "96px",
        }}
      >
        <div className="mb-8 flex items-end justify-between gap-6">
          <div>
            <p
              style={{
                fontFamily: "'Outfit', sans-serif",
                fontSize: "11px",
                color: "#00AAFF",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                marginBottom: "14px",
              }}
            >
              More Services
            </p>
            <h2 className="bebas text-[#FFFFFF]" style={{ fontSize: "clamp(42px, 6vw, 82px)", lineHeight: 0.95 }}>
              EXPLORE MORE
            </h2>
          </div>
          <a
            href="/#services"
            className="hidden md:inline-flex items-center gap-2 text-[#8c8c8c] transition-colors hover:text-[#FFFFFF]"
            style={{ fontFamily: "'Outfit', sans-serif", fontSize: "12px", letterSpacing: "0.12em", textTransform: "uppercase" }}
          >
            View All Services
            <ArrowRight size={14} />
          </a>
        </div>

        <div className="grid gap-px bg-[#1a1a1a] lg:grid-cols-3">
          {relatedServices.map((item) => (
            <Link
              key={item.slug}
              to={`/services/${item.slug}`}
              className="group bg-[#101010] p-6 transition-colors hover:bg-[#141414]"
            >
              <div className="mb-5 overflow-hidden">
                <img
                  src={item.heroImage}
                  alt={item.name}
                  className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p
                style={{ fontFamily: "'Outfit', sans-serif", fontSize: "11px", color: "#5a5a5a", letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: "8px" }}
              >
                {item.num}
              </p>
              <h3 className="bebas text-[#FFFFFF]" style={{ fontSize: "38px", lineHeight: 1 }}>
                {item.name}
              </h3>
              <p className="mt-3" style={{ fontFamily: "'Outfit', sans-serif", fontSize: "14px", color: "#9d9d9d", lineHeight: 1.75 }}>
                {item.shortDescription}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

