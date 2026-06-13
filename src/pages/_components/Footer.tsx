import { ArrowUpRight, Copyright } from "lucide-react";
import { motion, type Variants } from "motion/react";

const companyLinks = [
  { label: "Home", href: "#" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "Gallery", href: "#gallery" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/wetvacdetails" },
  { label: "Call / Text", href: "tel:7087970484" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 },
    },
  };

  const fadeUpVariants: Variants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100, damping: 20 },
    },
  };

  const textRevealVariants: Variants = {
    hidden: { y: "120%", opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 80, damping: 15 },
    },
  };

  return (
    <motion.footer
      className="relative w-full overflow-hidden border-t border-[rgba(0,170,255,0.22)] bg-[var(--bg-primary)] px-5 pt-14 pb-6 text-[var(--text-primary)] sm:px-8 sm:pt-16 md:px-12 md:pt-20 lg:pb-8"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-50px" }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-80" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-[70vw] -translate-x-1/2 rounded-full bg-[rgba(0,170,255,0.11)] blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-7xl pb-10 sm:pb-12 md:pb-14">
        <motion.div
          variants={fadeUpVariants}
          className="mb-10 flex flex-col items-center gap-3 text-center sm:mb-12 md:mb-0 md:hidden"
        >
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
            Reach Out To Us
          </span>
          <a
            href="tel:7087970484"
            className="text-base font-bold tracking-tight text-white transition hover:text-[var(--accent)] sm:text-lg"
          >
            (708) 797-0484
          </a>
          <a
            href="https://www.instagram.com/wetvacdetails"
            target="_blank"
            rel="noreferrer"
            className="text-lg font-bold tracking-tight text-white transition hover:text-[var(--accent)] sm:text-xl"
          >
            @wetvacdetails
          </a>
          <span className="text-sm text-[var(--text-muted)]">Chicago, IL &amp; Bergen County, NJ</span>
        </motion.div>

        <div className="grid grid-cols-2 gap-8 sm:gap-10 md:grid-cols-3 md:gap-8">
          <motion.div variants={fadeUpVariants} className="flex flex-col items-start gap-4 text-left">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Navigation
            </span>
            <ul className="flex flex-col gap-2.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/90 transition hover:text-[var(--accent)] sm:gap-2 sm:text-[13px] sm:tracking-[0.14em]"
                  >
                    <ArrowUpRight className="h-3 w-3 flex-shrink-0 text-white/55 transition group-hover:rotate-12 group-hover:text-[var(--accent)] sm:h-3.5 sm:w-3.5" />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div variants={fadeUpVariants} className="hidden flex-col items-center gap-4 text-center md:flex">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Reach Out To Us
            </span>
            <div className="flex flex-col items-center gap-2">
              <a
                href="tel:7087970484"
                className="text-[1.1rem] font-bold tracking-tight text-white transition hover:text-[var(--accent)] lg:text-[1.35rem]"
              >
                (708) 797-0484
              </a>
              <a
                href="https://www.instagram.com/wetvacdetails"
                target="_blank"
                rel="noreferrer"
                className="text-[1.1rem] font-bold tracking-tight text-white transition hover:text-[var(--accent)] lg:text-[1.35rem]"
              >
                @wetvacdetails
              </a>
            </div>
            <span className="text-sm text-[var(--text-muted)]">Chicago, IL &amp; Bergen County Area, NJ</span>
          </motion.div>

          <motion.div variants={fadeUpVariants} className="flex flex-col items-end gap-4 text-right">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-muted)]">
              Booking
            </span>
            <ul className="flex flex-col items-end gap-2.5">
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("http") ? "_blank" : undefined}
                    rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                    className="group inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-white/90 transition hover:text-[var(--accent)] sm:gap-2 sm:text-[13px] sm:tracking-[0.14em]"
                  >
                    <ArrowUpRight className="h-3 w-3 flex-shrink-0 text-white/55 transition group-hover:rotate-12 group-hover:text-[var(--accent)] sm:h-3.5 sm:w-3.5" />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      <motion.div
        variants={fadeUpVariants}
        className="relative z-10 mx-auto w-full max-w-7xl border-t border-white/10 pt-5 text-xs text-[var(--text-muted)]"
      >
        <div className="flex flex-col items-center gap-3 md:hidden">
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-[rgba(0,170,255,0.25)] bg-[rgba(255,255,255,0.04)] px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-[rgba(0,170,255,0.12)]"
          >
            <span>Book Your Detail</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 text-white/60">
              <Copyright className="h-3 w-3" />
            </span>
            <span>{year} Wet &amp; Vac Detail Services</span>
          </div>
          <div>"Turning Dirty into Dripping Clean"</div>
        </div>

        <div className="hidden items-center md:grid md:grid-cols-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 text-white/60">
              <Copyright className="h-3 w-3" />
            </span>
            <span>{year} All Rights Reserved</span>
          </div>
          <div className="flex justify-center">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(0,170,255,0.25)] bg-[rgba(255,255,255,0.04)] px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-[rgba(0,170,255,0.12)]"
            >
              <span>Book Your Detail</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="text-right">Wet &amp; Vac Detail Services</div>
        </div>
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none relative z-0 mt-6 flex select-none justify-center overflow-hidden p-2 -mb-2 [mask-image:linear-gradient(180deg,rgba(0,0,0,0.85)_0%,transparent_100%)] sm:mt-8 sm:p-4 sm:-mb-4"
      >
        <motion.span
          variants={textRevealVariants}
          className="font-serif bg-gradient-to-b from-white/10 via-[rgba(0,170,255,0.18)] to-transparent bg-clip-text text-[clamp(4rem,16vw,16rem)] font-extrabold leading-[0.85] tracking-normal text-transparent"
        >
          WET &amp; VAC
        </motion.span>
      </div>
    </motion.footer>
  );
}
