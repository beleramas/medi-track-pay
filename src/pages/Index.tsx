import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Stats } from "@/components/Stats";
import { Features } from "@/components/Features";
import { HowItWorks } from "@/components/HowItWorks";
import { AICopilotSection } from "@/components/AICopilotSection";
import { Testimonials } from "@/components/Testimonials";
import { Pricing } from "@/components/Pricing";
import { Partners } from "@/components/Partners";
import { CTA } from "@/components/CTA";
import { Footer } from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
          <Hero />
          <Stats />
          <HowItWorks />
          <Features />
          <AICopilotSection />
          <Testimonials />
          <Pricing />
          <Partners />
          <CTA />
          <Footer />
    </div>
  );
};

export default Index;
