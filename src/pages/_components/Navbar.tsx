import { useEffect, useState } from "react";

const NAV_HEIGHT_OFFSET = -88;

const navLinks = [
  { label: "Home", href: "#" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "Gallery", href: "#gallery" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
];

const LOGO_URL = "/logo.png";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (href: string) => {
    if (href === "#") {
      window.__lenis?.scrollTo(0);
      if (!window.__lenis) window.scrollTo({ top: 0, behavior: "smooth" });
      setMenuOpen(false);
      return;
    }

    const target = document.querySelector<HTMLElement>(href);
    if (!target) {
      setMenuOpen(false);
      return;
    }

    if (window.__lenis) {
      window.__lenis.scrollTo(target, { offset: NAV_HEIGHT_OFFSET });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setMenuOpen(false);
  };

  const handleNavClick = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollTo(href);
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
        <div className="navbar-inner">
         {/* Logo */}
          <a href="#" onClick={handleNavClick("#")} className="flex items-center cursor-none">
            <img
              src={LOGO_URL}
              alt="Wet &amp; Vac Detailing"
              className="w-auto object-contain"
              style={{ height: "68px", maxWidth: "228px" }}
            />
          </a>
          <div className="nav-links">
            {navLinks.slice(1).map((link) => (
              <a key={link.href} href={link.href} onClick={handleNavClick(link.href)}>
                {link.label}
              </a>
            ))}
          </div>

          <div className="nav-actions">
            <button type="button" className="btn-primary" onClick={() => scrollTo("#pricing")}>
              Book Now
            </button>
            <button
              type="button"
              className="hamburger"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      <div className={`mobile-menu-overlay ${menuOpen ? "open" : ""}`}>
        <button type="button" className="mobile-close" onClick={() => setMenuOpen(false)}>
          CLOSE
        </button>
        <div className="mobile-menu-links">
          {navLinks.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              onClick={handleNavClick(link.href)}
              className="mobile-nav-link"
              style={{ transitionDelay: menuOpen ? `${index * 60}ms` : "0ms" }}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
