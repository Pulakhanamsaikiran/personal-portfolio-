"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, FolderGit2, Layers, Server } from "lucide-react";
import { PROJECTS, PROJECT_CATEGORIES } from "@/data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

const STYLE_PRESETS = [
  {
    gradient: "from-violet-600/35 via-fuchsia-600/20 to-transparent",
    borderGlow: "group-hover:border-violet-500/60",
    badgeColor: "text-violet-300 bg-violet-500/10 border-violet-500/20",
  },
  {
    gradient: "from-blue-600/35 via-cyan-500/20 to-transparent",
    borderGlow: "group-hover:border-blue-400/60",
    badgeColor: "text-blue-300 bg-blue-500/10 border-blue-500/20",
  },
  {
    gradient: "from-rose-500/35 via-amber-500/20 to-transparent",
    borderGlow: "group-hover:border-rose-400/60",
    badgeColor: "text-rose-300 bg-rose-500/10 border-rose-500/20",
  },
  {
    gradient: "from-emerald-500/35 via-teal-500/20 to-transparent",
    borderGlow: "group-hover:border-emerald-400/60",
    badgeColor: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    gradient: "from-cyan-500/35 via-sky-500/20 to-transparent",
    borderGlow: "group-hover:border-cyan-400/60",
    badgeColor: "text-cyan-300 bg-cyan-500/10 border-cyan-500/20",
  },
];

function ProjectCard({ project, index }) {
  const cardRef = useRef(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const preset = STYLE_PRESETS[index % STYLE_PRESETS.length];
  const borderGlow = project.borderGlow || preset.borderGlow;
  const badgeColor = project.badgeColor || preset.badgeColor;
  const displayId = project.id || String(index + 1).padStart(2, "0");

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

  const projectLink = (project.projectUrl || project.liveUrl || "").trim();

  const handleCardClick = () => {
    if (!projectLink) return;
    window.open(projectLink, "_blank", "noopener,noreferrer");
  };

  return (
    <article
      ref={cardRef}
      onClick={handleCardClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`project-card h-full w-full group glass-card rounded-3xl p-6 sm:p-7 border border-white/10 ${borderGlow} transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
        projectLink ? "cursor-pointer hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-violet-950/40" : ""
      }`}
    >
      {/* Interactive Mouse Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.06), transparent 65%)`,
        }}
      />

      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-5">
          <span className="font-mono text-xs text-zinc-400 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
            #{displayId}
          </span>
          <div className="flex items-center gap-1.5">
            <span
              className={`font-mono text-[11px] px-2.5 py-1 rounded-full border ${badgeColor}`}
            >
              {project.category}
            </span>
            {projectLink && (
              <span
                aria-hidden="true"
                className="p-1.5 rounded-full bg-white/5 border border-white/10 text-zinc-300 group-hover:text-cyan-300 group-hover:border-cyan-400/40 transition-colors"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-bold text-white mb-1.5 group-hover:text-cyan-300 transition-colors">
          {project.title}
        </h3>
        <p className="text-xs sm:text-sm font-medium text-violet-300/90 mb-3">
          {project.subtitle}
        </p>
        {project.supportTag && (
          <div className="mb-3.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 px-3 py-1 text-[11px] font-mono font-medium text-emerald-300">
              <Server className="w-3 h-3 text-emerald-400" />
              <span>{project.supportTag}</span>
            </span>
          </div>
        )}
        <p className="text-sm text-zinc-400 leading-relaxed mb-6">
          {project.description}
        </p>
      </div>

      <div className="relative z-10 space-y-4 pt-4 border-t border-white/10">
        <div className="flex flex-wrap gap-1.5">
          {project.tech.map((item) => (
            <span
              key={item}
              className="text-[11px] font-mono text-zinc-300 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5"
            >
              {item}
            </span>
          ))}
        </div>

        {projectLink && (
          <div className="pt-1 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-xs font-semibold text-zinc-100 group-hover:bg-white group-hover:text-zinc-950 group-hover:border-transparent transition-all duration-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 group-hover:bg-zinc-950" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 group-hover:bg-zinc-950" />
              </span>
              <span>Explore It</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
            </span>
            <span className="font-mono text-[11px] text-zinc-500 group-hover:text-zinc-300 transition-colors">
              Live Preview
            </span>
          </div>
        )}
      </div>
    </article>
  );
}

export default function Projects({ projects = PROJECTS, info = {} }) {
  const sectionRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState("All");

  const list = projects.length > 0 ? projects : PROJECTS;
  const categories = [
    "All",
    ...Array.from(
      new Set([
        ...PROJECT_CATEGORIES.filter((c) => c !== "All"),
        ...list.map((p) => p.category).filter(Boolean),
      ])
    ),
  ].filter(
    (cat) => cat === "All" || list.some((p) => p.category === cat)
  );

  const filteredProjects =
    activeCategory === "All"
      ? list
      : list.filter((p) => p.category === activeCategory);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const el = sectionRef.current;
    const animateCards = () => {
      gsap.fromTo(
        el.querySelectorAll(".project-card"),
        { y: 28, scale: 0.97, opacity: 0.3 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "opacity,transform",
        }
      );
    };

    if (activeCategory !== "All") {
      animateCards();
      return;
    }

    let animated = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animated) {
          animated = true;
          animateCards();
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [activeCategory]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-8 sm:py-14 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400 mb-3">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>{info.projectsLabel || "Selected Work"}</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
            <span className="text-gradient">
              {info.projectsHeading || "Projects."}
            </span>
          </h2>
        </div>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5 mb-10">
          {categories.map((category) => {
            const count =
              category === "All"
                ? list.length
                : list.filter((p) => p.category === category).length;
            const isActive = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? "bg-white text-zinc-950 shadow-md"
                    : "glass-card text-zinc-400 hover:text-white hover:border-white/20"
                }`}
              >
                <Layers className="w-3.5 h-3.5 opacity-75" />
                <span>{category}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-zinc-900/10 text-zinc-900" : "bg-white/5 text-zinc-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-6 perspective-1000">
          {filteredProjects.map((project, idx) => (
            <ProjectCard
              key={project._id || project.id || project.title}
              project={project}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
