"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Code2, Sparkles, Terminal } from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

export default function About({ info = PERSONAL_INFO, projectCount = 10 }) {
  const sectionRef = useRef(null);
  const statsRef = useRef(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".about-reveal",
        { y: 20, opacity: 0.25 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "opacity,transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 92%",
            once: true,
          },
        }
      );
    }, sectionRef);

    const statsContainer = statsRef.current;
    let observer;
    if (statsContainer) {
      const statElements = Array.from(
        statsContainer.querySelectorAll(".stat-counter")
      );
      statElements.forEach((el) => {
        el.textContent = `0${el.dataset.suffix || ""}`;
      });

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              statElements.forEach((el) => {
                const target = Number(el.dataset.target || 0);
                const suffix = el.dataset.suffix || "";
                const counter = { val: 0 };
                el.textContent = `0${suffix}`;
                gsap.killTweensOf(counter);
                gsap.to(counter, {
                  val: target,
                  duration: 1.4,
                  ease: "power2.out",
                  onUpdate: () => {
                    el.textContent = `${Math.round(counter.val)}${suffix}`;
                  },
                });
              });
            }
          });
        },
        { threshold: 0.35 }
      );
      observer.observe(statsContainer);
    }

    return () => {
      ctx.revert();
      observer?.disconnect();
    };
  }, []);

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -y * 14,
      rotateY: x * 14,
    });
  };

  const handleCardMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-8 sm:py-14 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Bio */}
          <div className="lg:col-span-7 space-y-6">
            <div className="about-reveal inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>01 // About Me</span>
            </div>

            <h2 className="about-reveal font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {(() => {
                const heading =
                  info.aboutHeading || "Engineering meets interactive craft.";
                const words = heading.trim().split(/\s+/);
                if (words.length <= 2) {
                  return <span className="text-gradient">{heading}</span>;
                }
                const lead = words.slice(0, -2).join(" ");
                const tail = words.slice(-2).join(" ");
                return (
                  <>
                    {lead} <span className="text-gradient">{tail}</span>
                  </>
                );
              })()}
            </h2>

            <div className="about-reveal space-y-4 text-zinc-400 text-base sm:text-lg leading-relaxed">
              {(info.bio || PERSONAL_INFO.bio).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Stats Grid */}
            <div
              ref={statsRef}
              className="about-reveal stats-grid grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-4"
            >
              {(info.stats || PERSONAL_INFO.stats).map((stat, idx) => {
                const displayVal = idx === 0 ? `${projectCount}+` : stat.value;
                const match = String(displayVal).match(/^(\d+)(.*)$/);
                const targetNum = match ? match[1] : "0";
                const suffix = match ? match[2] : "";

                return (
                  <div
                    key={stat.label}
                    className="glass-card rounded-2xl p-4 sm:p-5 text-center sm:text-left"
                  >
                    <div
                      className="stat-counter font-display text-2xl sm:text-3xl font-bold text-white"
                      data-target={targetNum}
                      data-suffix={suffix}
                    >
                      {displayVal}
                    </div>
                    <div className="text-xs sm:text-sm text-zinc-400 mt-1">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 3D Interactive Developer Card */}
          <div className="lg:col-span-5 about-reveal perspective-1000">
            <div
              onMouseMove={handleCardMouseMove}
              onMouseLeave={handleCardMouseLeave}
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition: "transform 0.18s ease-out",
              }}
              className="glass-card rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl shadow-violet-950/30 relative overflow-hidden"
            >
              {/* Ambient Glow */}
              <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-violet-600/25 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                    <Terminal className="w-4 h-4 text-violet-400" />
                    <span>{info.codeFileName || "pulakhanam.saikiran.js"}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
                  </div>
                </div>

                <pre className="font-mono text-xs sm:text-sm leading-relaxed text-zinc-300 overflow-x-auto">
                  <code>
{`const developer = {
  name: "${info.fullName}",
  email: "${info.email}",
  projectsShipped: ${projectCount},
  stack: ${JSON.stringify(info.codeStack || ["Next.js", "Three.js", "GSAP"])},
  openToWork: ${info.openToWork !== undefined ? info.openToWork : true}
};`}
                  </code>
                </pre>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    {info.codeFooterLeft || "JavaScript / JSX"}
                  </span>
                  <span className="text-emerald-400 font-mono">
                    {info.codeFooterRight || "● Ready to Collaborate"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
