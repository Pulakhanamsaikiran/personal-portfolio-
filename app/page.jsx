import { Suspense } from "react";
import { connection } from "next/server";
import Scene3D from "@/components/Scene3D";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Certifications from "@/components/Certifications";
import Resume from "@/components/Resume";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { getPortfolioContent } from "@/lib/portfolioDb";

export const instant = false;

function PortfolioShell({ data }) {
  const info = data?.info;
  const projects = data?.projects;
  const skills = data?.skills;
  const experience = data?.experience;
  const education = data?.education;
  const certifications = data?.certifications;
  const projectCount = projects?.length ?? 10;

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
      <Navbar info={info} />

      {/* Main Content */}
      <main className="relative z-10">
        <Hero info={info} projectCount={projectCount} />
        <About info={info} projectCount={projectCount} />
        <Skills skills={skills} info={info} />
        <Projects projects={projects} info={info} />
        <Experience experience={experience} education={education} info={info} />
        <Certifications certifications={certifications} info={info} />
        <Resume info={info} />
        <Contact info={info} />
      </main>

      <Footer info={info} />
    </div>
  );
}

async function DynamicPortfolio() {
  await connection();
  const data = await getPortfolioContent();
  return <PortfolioShell data={data} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<PortfolioShell />}>
      <DynamicPortfolio />
    </Suspense>
  );
}
