import CustomCursor from "./_components/CustomCursor.tsx";
import Navbar from "./_components/Navbar.tsx";
import Services from "./_components/Services.tsx";
import Stats from "./_components/Stats.tsx";
import About from "./_components/About.tsx";
import Gallery from "./_components/Gallery.tsx";
import Testimonials from "./_components/Testimonials.tsx";
import BookingForm from "./_components/BookingForm.tsx";
import Footer from "./_components/Footer.tsx";
import { HeroSection } from "@/components/hero-section.tsx";

export default function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground" style={{ overflowX: 'clip' }}>
      <CustomCursor />
      <Navbar />
      {/* <Hero /> */}
      <HeroSection />
      <Services />
      <Stats />
      <About />
      <Gallery />
      <Testimonials />
      <BookingForm />
      <Footer />
    </div>
  );
}
