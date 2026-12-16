"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Briefcase,
  Building2,
  GraduationCap,
  MapPin,
  Server,
} from "lucide-react";
import { EDUCATION, EXPERIENCE } from "@/data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

const EDU_ACCENTS = [
  "from-violet-500/30 to-cyan-500/10",
  "from-cyan-500/30 to-blue-500/10",
  "from-emerald-500/30 to-teal-500/10",
];

export default function Experience({
  experience = EXPERIENCE,
  education = EDUCATION,
  info = {},
}) {
  const sectionRef = useRef(null);
  const expList = experience.length > 0 ? experience : EXPERIENCE;
  const rawEduList = education.length > 0 ? education : EDUCATION;
  const eduList = [...rawEduList].sort((a, b) => {
    const yearA = parseInt((a.period || "").match(/\d{4}/)?.[0] || "9999", 10);
    const yearB = parseInt((b.period || "").match(/\d{4}/)?.[0] || "9999", 10);
    if (yearA !== yearB) return yearA - yearB;
    return (a.period || "").length - (b.period || "").length;
  });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".exp-current-card",
        { y: 20, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 92%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".edu-card",
        { y: 20, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: ".edu-grid",
            start: "top 92%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const currentRole = expList[0];

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-8 sm:py-14 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-violet-400 mb-3">
              <Briefcase className="w-3.5 h-3.5" />
              <span>{info.experienceLabel || "04 // Experience & Education"}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {(() => {
                const heading = info.experienceHeading || "Career & Education.";
                const words = heading.trim().split(/\s+/);
                if (words.length <= 1) {
                  return <span className="text-gradient">{heading}</span>;
                }
                const lead = words.slice(0, -1).join(" ");
                const tail = words[words.length - 1];
                return (
                  <>
                    {lead} <span className="text-gradient">{tail}</span>
                  </>
                );
              })()}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md">
            {info.experienceSubtitle ||
              "Currently building backend systems at Colourmoon, backed by a B.Tech in EEE and 10+ shipped web platforms."}
          </p>
        </div>

        {/* Current Work Experience Spotlight */}
        {currentRole && (
          <div className="exp-current-card glass-card rounded-3xl p-7 sm:p-9 border border-violet-500/30 relative overflow-hidden mb-10">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-4 max-w-3xl">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-1 text-xs font-mono text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Current Role · {currentRole.period}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                    <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                    {currentRole.company}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
                    <Server className="w-6 h-6 text-violet-400 shrink-0" />
                    <span>{currentRole.role}</span>
                  </h3>
                  <p className="text-sm sm:text-base text-zinc-300 mt-3 leading-relaxed">
                    {currentRole.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap lg:max-w-xs gap-2">
                {currentRole.highlights.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono text-zinc-200 bg-white/5 px-3 py-1.5 rounded-xl border border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Education Grid */}
        <div className="mb-5 flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
          <GraduationCap className="w-4 h-4" />
          <span>Academic Background</span>
        </div>

        <div className="edu-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {eduList.map((edu, idx) => {
            const displayId = String(idx + 1).padStart(2, "0");
            const accent = edu.accent || EDU_ACCENTS[idx % EDU_ACCENTS.length];
            return (
              <div
                key={edu._id || displayId}
                className="edu-card group glass-card rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-cyan-400/40 transition-colors relative overflow-hidden flex flex-col justify-between"
              >
                <div
                  className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${accent} opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none`}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="font-mono text-xs text-zinc-400 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                      {displayId}
                    </span>
                    <span className="font-mono text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full">
                      {edu.period}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-white mb-1">
                    {edu.degree}
                  </h3>
                  <p className="text-xs font-medium text-violet-300 mb-4">
                    {edu.subtitle}
                  </p>
                </div>

                <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1.5 leading-snug">
                    <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{edu.institution}</span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-400 shrink-0">
                    {edu.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
