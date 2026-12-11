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

export default function Experience() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".exp-current-card", {
        y: 35,
        opacity: 0,
        duration: 0.75,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });

      gsap.from(".edu-card", {
        y: 35,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".edu-grid",
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const currentRole = EXPERIENCE[0];

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-24 sm:py-32 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-violet-400 mb-3">
              <Briefcase className="w-3.5 h-3.5" />
              <span>04 // Experience &amp; Education</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Career &amp; <span className="text-gradient">Education.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md">
            Currently building backend systems at Colourmoon, backed by a B.Tech
            in EEE and 10+ shipped web platforms.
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

        <div className="edu-grid grid grid-cols-1 md:grid-cols-3 gap-6">
          {EDUCATION.map((edu) => (
            <div
              key={edu.id}
              className="edu-card group glass-card rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-cyan-400/40 transition-colors relative overflow-hidden flex flex-col justify-between"
            >
              <div
                className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${edu.accent} opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none`}
              />

              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="font-mono text-xs text-zinc-400 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                    {edu.id}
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
          ))}
        </div>
      </div>
    </section>
  );
}
