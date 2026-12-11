"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FolderGit2, Layers } from "lucide-react";
import { PROJECTS, PROJECT_CATEGORIES } from "@/data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

function ProjectCard({ project }) {
  const cardRef = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    setSpot({ x: xPct, y: yPct, active: true });

    gsap.to(card, {
      rotateY: x * 9,
      rotateX: -y * 9,
      transformPerspective: 950,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    setSpot((prev) => ({ ...prev, active: false }));
    if (!card) return;
    gsap.to(card, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.45,
      ease: "power3.out",
    });
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`project-card group glass-card rounded-3xl p-6 sm:p-7 border border-white/10 ${project.borderGlow} transition-colors relative overflow-hidden flex flex-col justify-between`}
    >
      {/* Interactive Mouse Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(139,92,246,0.14), transparent 65%)`,
        }}
      />

      {/* Top Gradient Mesh */}
      <div
        className={`absolute inset-x-0 top-0 h-36 bg-gradient-to-b ${project.gradient} opacity-55 group-hover:opacity-100 transition-opacity pointer-events-none`}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-5">
          <span className="font-mono text-xs text-zinc-400 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
            #{project.id}
          </span>
          <span
            className={`font-mono text-[11px] px-2.5 py-1 rounded-full border ${project.badgeColor}`}
          >
            {project.category}
          </span>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-1.5 group-hover:text-cyan-300 transition-colors">
          {project.title}
        </h3>
        <p className="text-xs sm:text-sm font-medium text-violet-300/90 mb-3.5">
          {project.subtitle}
        </p>
        <p className="text-sm text-zinc-400 leading-relaxed mb-6">
          {project.description}
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap gap-1.5 pt-4 border-t border-white/10">
        {project.tech.map((item) => (
          <span
            key={item}
            className="text-[11px] font-mono text-zinc-300 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
          >
            {item}
          </span>
        ))}
      </div>
    </article>
  );
}

export default function Projects() {
  const sectionRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredProjects =
    activeCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".project-card", {
        y: 35,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [activeCategory]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400 mb-3">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>03 // Selected Work</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
            <span className="text-gradient">Projects.</span>
          </h2>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5 mb-10">
          {PROJECT_CATEGORIES.map((category) => {
            const count =
              category === "All"
                ? PROJECTS.length
                : PROJECTS.filter((p) => p.category === category).length;
            const isActive = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/25"
                    : "glass-card text-zinc-400 hover:text-white hover:border-white/20"
                }`}
              >
                <Layers className="w-3.5 h-3.5 opacity-75" />
                <span>{category}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-white/5 text-zinc-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
