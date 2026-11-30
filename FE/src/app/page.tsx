import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";
import { TeamProjectsSection } from "@/components/TeamProjectsSection";
import { TeamShowcase } from "@/components/TeamShowcase";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <TeamShowcase />
        <TeamProjectsSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
