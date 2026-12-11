import Scene3D from "@/components/Scene3D";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Certifications from "@/components/Certifications";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export const instant = false;

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#050508] text-[#f4f4f6] noise-overlay">
      {/* Interactive 3D Three.js WebGL Background */}
      <Scene3D />

      {/* Ambient Radial Lighting */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-violet-700/15 blur-[130px]" />
        <div className="absolute top-1/2 -right-40 w-[480px] h-[480px] rounded-full bg-cyan-500/10 blur-[130px]" />
      </div>

      {/* Custom Magnetic Cursor (Desktop) */}
      <CustomCursor />

      {/* Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Certifications />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
